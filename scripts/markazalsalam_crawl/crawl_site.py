#!/usr/bin/env python3
"""
Crawl https://markazalsalam.com/ and extract:

  - Design theme (CSS variables, colors, fonts)
  - Effects / transitions / animations / keyframes / motion hints
  - Page structure (headings, nav, sections, landmarks)
  - Download images, GIFs, SVGs, icons, and other graphics

Usage:
  pip install -r requirements.txt
  python crawl_site.py
  python crawl_site.py --url https://markazalsalam.com/ --out ./output --max-pages 25

Be polite: default delay between requests is 0.6s. Respect robots.txt paths that are disallowed.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import OrderedDict
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path
from typing import Any, Optional

try:
    from bs4 import BeautifulSoup  # type: ignore
except ImportError:
    BeautifulSoup = None  # type: ignore

USER_AGENT = (
    "MarkazDesignCrawler/1.0 (+local research; contact: local-dev; "
    "respectful single-site design extraction)"
)
DEFAULT_URL = "https://markazalsalam.com/"
ASSET_EXT = {
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".svg",
    ".webp",
    ".ico",
    ".avif",
    ".bmp",
    ".apng",
}
FONT_EXT = {".woff", ".woff2", ".ttf", ".otf", ".eot"}
CSS_URL_RE = re.compile(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)", re.I)
COLOR_RE = re.compile(
    r"(#[0-9a-fA-F]{3,8}\b|rgba?\(\s*[^)]+\)|hsla?\(\s*[^)]+\))",
    re.I,
)
FONT_FAMILY_RE = re.compile(r"font-family\s*:\s*([^;!}{]+)", re.I)
FONT_FACE_RE = re.compile(r"@font-face\s*\{([^}]+)\}", re.I | re.S)
KEYFRAMES_RE = re.compile(r"@(-webkit-)?keyframes\s+([A-Za-z0-9_-]+)\s*\{", re.I)
ANIMATION_PROP_RE = re.compile(
    r"(?:^|[{;\s])((?:-webkit-)?animation(?:-[a-z]+)?)\s*:\s*([^;!}{]+)",
    re.I,
)
TRANSITION_PROP_RE = re.compile(
    r"(?:^|[{;\s])((?:-webkit-)?transition(?:-[a-z]+)?)\s*:\s*([^;!}{]+)",
    re.I,
)
TRANSFORM_PROP_RE = re.compile(
    r"(?:^|[{;\s])((?:-webkit-)?transform(?:-[a-z]+)?)\s*:\s*([^;!}{]+)",
    re.I,
)
CSS_VAR_RE = re.compile(r"(--[A-Za-z0-9_-]+)\s*:\s*([^;!}{]+)", re.I)
IMPORT_RE = re.compile(r"@import\s+(?:url\()?['\"]?([^)'\";\s]+)['\"]?\)?", re.I)
GOOGLE_FONTS_RE = re.compile(
    r"fonts\.googleapis\.com/css[^\"'\s)]+|fonts\.gstatic\.com/[^\"'\s)]+",
    re.I,
)


@dataclass
class CrawlState:
    base_netloc: str
    out_dir: Path
    delay: float
    max_pages: int
    visited_pages: set[str] = field(default_factory=set)
    visited_assets: set[str] = field(default_factory=set)
    pages: list[dict[str, Any]] = field(default_factory=list)
    css_texts: OrderedDict[str, str] = field(default_factory=OrderedDict)
    downloaded: list[dict[str, Any]] = field(default_factory=list)
    errors: list[dict[str, str]] = field(default_factory=list)


def log(msg: str) -> None:
    print(msg, flush=True)


def abs_url(base: str, href: str) -> Optional[str]:
    if not href or href.startswith(("data:", "javascript:", "mailto:", "tel:", "#")):
        return None
    return urllib.parse.urljoin(base, href.strip())


def iri_to_uri(url: str) -> str:
    """Encode non-ASCII paths (Arabic filenames, etc.) for urllib on Windows."""
    parts = urllib.parse.urlsplit(url)
    # Avoid double-encoding already-percent-encoded segments
    path = urllib.parse.quote(urllib.parse.unquote(parts.path), safe="/:@!$&'()*+,;=-._~")
    query = urllib.parse.quote(urllib.parse.unquote(parts.query), safe="=&%:@!$'()*+,;=-._~")
    fragment = urllib.parse.quote(urllib.parse.unquote(parts.fragment), safe="")
    netloc = parts.netloc
    try:
        # idna for internationalized domains if needed
        host = parts.hostname.encode("idna").decode("ascii") if parts.hostname else ""
        if host:
            auth = ""
            if parts.username:
                auth = parts.username
                if parts.password:
                    auth += f":{parts.password}"
                auth += "@"
            port = f":{parts.port}" if parts.port else ""
            netloc = f"{auth}{host}{port}"
    except Exception:
        pass
    return urllib.parse.urlunsplit((parts.scheme, netloc, path, query, fragment))


def same_site(url: str, netloc: str) -> bool:
    try:
        p = urllib.parse.urlparse(url)
    except Exception:
        return False
    host = (p.netloc or "").lower()
    return host == netloc or host.endswith("." + netloc)


def safe_name(url: str, default: str = "file") -> str:
    path = urllib.parse.urlparse(url).path
    name = Path(path).name or default
    name = re.sub(r"[^\w.\-]+", "_", name)
    if len(name) > 120:
        digest = hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
        stem = Path(name).stem[:80]
        suffix = Path(name).suffix[:20]
        name = f"{stem}_{digest}{suffix}"
    return name or default


def fetch(url: str, timeout: float = 30.0) -> tuple[bytes, str, str]:
    req = urllib.request.Request(
        iri_to_uri(url),
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "*/*",
            "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
        },
        method="GET",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        content_type = resp.headers.get("Content-Type", "") or ""
        final_url = resp.geturl()
        data = resp.read()
    return data, content_type, final_url


def polite_get(state: CrawlState, url: str) -> Optional[tuple[bytes, str, str]]:
    time.sleep(state.delay)
    try:
        return fetch(url)
    except Exception as exc:  # noqa: BLE001
        state.errors.append({"url": url, "error": str(exc)})
        log(f"  ! fail {url}: {exc}")
        return None


class OutlineParser(HTMLParser):
    """Fallback structure extractor without BeautifulSoup."""

    def __init__(self) -> None:
        super().__init__()
        self.outline: list[dict[str, Any]] = []
        self._stack: list[str] = []
        self._capture_tag: Optional[str] = None
        self._buf: list[str] = []
        self.title = ""
        self.meta: list[dict[str, str]] = []
        self.links: list[str] = []
        self.scripts: list[str] = []
        self.stylesheets: list[str] = []
        self.inline_styles: list[str] = []
        self.images: list[dict[str, str]] = []
        self.svgs_inline = 0
        self.class_tokens: set[str] = set()
        self.id_tokens: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, Optional[str]]]) -> None:
        ad = {k: (v or "") for k, v in attrs}
        if ad.get("class"):
            self.class_tokens.update(ad["class"].split())
        if ad.get("id"):
            self.id_tokens.add(ad["id"])

        if tag == "meta":
            self.meta.append(ad)
        if tag == "link":
            rel = ad.get("rel", "").lower()
            href = ad.get("href", "")
            if "stylesheet" in rel and href:
                self.stylesheets.append(href)
            elif href:
                self.links.append(href)
        if tag == "script" and ad.get("src"):
            self.scripts.append(ad["src"])
        if tag == "style":
            self._capture_tag = "style"
            self._buf = []
        if tag == "title":
            self._capture_tag = "title"
            self._buf = []
        if tag == "a" and ad.get("href"):
            self.links.append(ad["href"])
        if tag in {"img", "source", "image"}:
            for key in ("src", "data-src", "data-lazy-src", "srcset", "href", "xlink:href"):
                if ad.get(key):
                    self.images.append({"tag": tag, "attr": key, "value": ad[key]})
        if tag == "svg":
            self.svgs_inline += 1
        if re.fullmatch(r"h[1-6]", tag) or tag in {
            "header",
            "nav",
            "main",
            "section",
            "article",
            "aside",
            "footer",
            "form",
        }:
            self.outline.append(
                {
                    "tag": tag,
                    "id": ad.get("id") or None,
                    "class": ad.get("class") or None,
                    "role": ad.get("role") or None,
                    "aria_label": ad.get("aria-label") or None,
                    "depth": len(self._stack),
                }
            )
        self._stack.append(tag)

    def handle_endtag(self, tag: str) -> None:
        if self._capture_tag == tag:
            text = "".join(self._buf).strip()
            if tag == "title":
                self.title = text
            elif tag == "style" and text:
                self.inline_styles.append(text)
            self._capture_tag = None
            self._buf = []
        if self._stack and self._stack[-1] == tag:
            self._stack.pop()
        elif tag in self._stack:
            while self._stack and self._stack[-1] != tag:
                self._stack.pop()
            if self._stack:
                self._stack.pop()

    def handle_data(self, data: str) -> None:
        if self._capture_tag:
            self._buf.append(data)


def parse_html(html: str, page_url: str) -> dict[str, Any]:
    if BeautifulSoup is not None:
        return parse_html_bs4(html, page_url)
    parser = OutlineParser()
    parser.feed(html)
    return {
        "url": page_url,
        "title": parser.title,
        "meta": parser.meta,
        "outline": parser.outline,
        "stylesheets": parser.stylesheets,
        "inline_styles": parser.inline_styles,
        "scripts": parser.scripts,
        "links": parser.links,
        "images": parser.images,
        "inline_svg_count": parser.svgs_inline,
        "classes": sorted(parser.class_tokens),
        "ids": sorted(parser.id_tokens),
        "text_blocks": [],
    }


def parse_html_bs4(html: str, page_url: str) -> dict[str, Any]:
    soup = BeautifulSoup(html, "html.parser")
    title = (soup.title.string or "").strip() if soup.title else ""
    meta = []
    for m in soup.find_all("meta"):
        meta.append({k: v for k, v in m.attrs.items() if isinstance(v, str)})

    outline = []
    for el in soup.find_all(
        ["h1", "h2", "h3", "h4", "h5", "h6", "header", "nav", "main", "section", "article", "aside", "footer", "form"]
    ):
        outline.append(
            {
                "tag": el.name,
                "id": el.get("id"),
                "class": " ".join(el.get("class", [])) if el.get("class") else None,
                "role": el.get("role"),
                "aria_label": el.get("aria-label"),
                "text": " ".join(el.stripped_strings)[:180] or None,
            }
        )

    stylesheets = []
    for link in soup.find_all("link", href=True):
        rel = " ".join(link.get("rel") or []).lower()
        if "stylesheet" in rel or link.get("as") == "style":
            stylesheets.append(link["href"])

    inline_styles = [s.get_text() for s in soup.find_all("style") if s.get_text(strip=True)]
    scripts = [s["src"] for s in soup.find_all("script", src=True)]
    links = [a["href"] for a in soup.find_all("a", href=True)]

    images: list[dict[str, str]] = []
    for tag in soup.find_all(["img", "source", "image", "use"]):
        for key in ("src", "data-src", "data-lazy-src", "data-original", "href", "xlink:href"):
            val = tag.get(key)
            if val:
                images.append({"tag": tag.name, "attr": key, "value": val})
        srcset = tag.get("srcset")
        if srcset:
            images.append({"tag": tag.name, "attr": "srcset", "value": srcset})

    # CSS background images in style attrs
    for el in soup.find_all(style=True):
        for match in CSS_URL_RE.findall(el.get("style", "")):
            images.append({"tag": el.name, "attr": "style-url", "value": match})

    classes = sorted({c for el in soup.find_all(class_=True) for c in el.get("class", [])})
    ids = sorted({el.get("id") for el in soup.find_all(id=True) if el.get("id")})

    text_blocks = []
    for el in soup.find_all(["h1", "h2", "h3", "p", "li", "button", "a"]):
        text = " ".join(el.stripped_strings)
        if text and len(text) > 1:
            text_blocks.append({"tag": el.name, "text": text[:300]})

    # Landmark / section tree (shallow)
    structure_tree = build_section_tree(soup)

    return {
        "url": page_url,
        "title": title,
        "meta": meta,
        "outline": outline,
        "structure_tree": structure_tree,
        "stylesheets": stylesheets,
        "inline_styles": inline_styles,
        "scripts": scripts,
        "links": links,
        "images": images,
        "inline_svg_count": len(soup.find_all("svg")),
        "classes": classes,
        "ids": ids,
        "text_blocks": text_blocks[:400],
        "body_classes": soup.body.get("class", []) if soup.body else [],
        "html_lang": soup.html.get("lang") if soup.html else None,
    }


def build_section_tree(soup: Any) -> list[dict[str, Any]]:
    root = soup.body or soup
    nodes = []

    def walk(el: Any, depth: int = 0) -> Optional[dict[str, Any]]:
        if not getattr(el, "name", None):
            return None
        if el.name in {"script", "style", "noscript"}:
            return None
        interesting = el.name in {
            "header",
            "nav",
            "main",
            "section",
            "article",
            "aside",
            "footer",
            "div",
            "ul",
            "ol",
            "form",
        }
        if not interesting:
            kids = []
            for child in list(getattr(el, "children", []) or []):
                node = walk(child, depth)
                if node:
                    kids.append(node)
            if len(kids) == 1:
                return kids[0]
            return {"tag": "fragment", "children": kids} if kids and depth == 0 else None

        heading = None
        for h in el.find_all(re.compile(r"^h[1-6]$"), recursive=False):
            heading = " ".join(h.stripped_strings)[:160]
            break
        if not heading:
            for h in el.find_all(re.compile(r"^h[1-6]$"), recursive=True):
                heading = " ".join(h.stripped_strings)[:160]
                break

        node = {
            "tag": el.name,
            "id": el.get("id"),
            "class": " ".join(el.get("class", [])[:8]) if el.get("class") else None,
            "heading": heading,
            "children": [],
        }
        if depth < 5:
            for child in el.find_all(
                ["header", "nav", "main", "section", "article", "aside", "footer", "div"],
                recursive=False,
            ):
                child_node = walk(child, depth + 1)
                if child_node and child_node.get("tag") != "fragment":
                    node["children"].append(child_node)
        # Drop empty generic divs
        if el.name == "div" and not node["id"] and not node["heading"] and not node["children"]:
            return None
        return node

    tree = walk(root, 0)
    if tree:
        nodes.append(tree)
    return nodes


def split_srcset(value: str) -> list[str]:
    parts = []
    for chunk in value.split(","):
        url = chunk.strip().split(" ")[0].strip()
        if url:
            parts.append(url)
    return parts


def collect_asset_urls(page: dict[str, Any], page_url: str) -> list[str]:
    urls: list[str] = []
    for item in page.get("images") or []:
        raw = item.get("value") or ""
        if item.get("attr") == "srcset":
            for u in split_srcset(raw):
                abs_u = abs_url(page_url, u)
                if abs_u:
                    urls.append(abs_u)
        else:
            abs_u = abs_url(page_url, raw)
            if abs_u:
                urls.append(abs_u)
    return urls


def extract_css_urls(css_text: str, css_url: str) -> list[str]:
    urls = []
    for match in CSS_URL_RE.findall(css_text):
        u = abs_url(css_url, match)
        if u:
            urls.append(u)
    for match in IMPORT_RE.findall(css_text):
        u = abs_url(css_url, match)
        if u:
            urls.append(u)
    for match in GOOGLE_FONTS_RE.findall(css_text):
        urls.append("https://" + match if match.startswith("fonts.") else match)
    return urls


def analyze_css(bundle: OrderedDict[str, str]) -> dict[str, Any]:
    all_css = "\n\n".join(bundle.values())
    colors = sorted(set(COLOR_RE.findall(all_css)))
    fonts = sorted({f.strip().strip("'\"") for f in FONT_FAMILY_RE.findall(all_css) if f.strip()})
    css_vars = {}
    for name, value in CSS_VAR_RE.findall(all_css):
        css_vars.setdefault(name, value.strip())

    font_faces = []
    for block in FONT_FACE_RE.findall(all_css):
        family = None
        srcs = CSS_URL_RE.findall(block)
        fam = re.search(r"font-family\s*:\s*([^;]+)", block, re.I)
        if fam:
            family = fam.group(1).strip().strip("'\"")
        font_faces.append({"family": family, "srcs": srcs})

    keyframes = sorted({m[1] for m in KEYFRAMES_RE.findall(all_css)})
    animations = [
        {"property": p, "value": v.strip()}
        for p, v in ANIMATION_PROP_RE.findall(all_css)
        if v.strip() and v.strip().lower() != "none"
    ]
    transitions = [
        {"property": p, "value": v.strip()}
        for p, v in TRANSITION_PROP_RE.findall(all_css)
        if v.strip() and v.strip().lower() != "none"
    ]
    transforms = [
        {"property": p, "value": v.strip()}
        for p, v in TRANSFORM_PROP_RE.findall(all_css)
        if v.strip() and v.strip().lower() != "none"
    ]

    # Deduplicate verbose lists while preserving order
    def uniq(items: list[dict[str, str]], limit: int = 400) -> list[dict[str, str]]:
        seen = set()
        out = []
        for it in items:
            key = (it["property"].lower(), it["value"])
            if key in seen:
                continue
            seen.add(key)
            out.append(it)
            if len(out) >= limit:
                break
        return out

    motion_keywords = sorted(
        {
            kw
            for kw in (
                "parallax",
                "fade",
                "slide",
                "zoom",
                "bounce",
                "spin",
                "float",
                "pulse",
                "shake",
                "marquee",
                "scroll",
                "reveal",
                "aos",
                "wow",
                "swiper",
                "slick",
                "lottie",
                "gsap",
                "anime",
                "motion",
                "transition",
                "transform",
                "keyframes",
                "hover",
                "sticky",
                "fixed",
            )
            if re.search(rf"\b{kw}\b", all_css, re.I)
        }
    )

    return {
        "stylesheet_count": len(bundle),
        "stylesheet_urls": list(bundle.keys()),
        "css_variables": css_vars,
        "colors": colors[:500],
        "font_families": fonts,
        "font_faces": font_faces,
        "keyframes": keyframes,
        "animations": uniq(animations),
        "transitions": uniq(transitions),
        "transforms": uniq(transforms),
        "motion_keywords_detected": motion_keywords,
        "google_fonts_refs": sorted(set(GOOGLE_FONTS_RE.findall(all_css))),
    }


def guess_kind(url: str, content_type: str = "") -> str:
    path = urllib.parse.urlparse(url).path.lower()
    ext = Path(path).suffix
    ct = content_type.lower()
    if "svg" in ct or ext == ".svg":
        return "svg"
    if "gif" in ct or ext == ".gif":
        return "gif"
    if ext in FONT_EXT or "font" in ct:
        return "font"
    if ext in ASSET_EXT or ct.startswith("image/"):
        return "image"
    if "css" in ct or ext == ".css":
        return "css"
    return "other"


def download_asset(state: CrawlState, url: str, subdir: str) -> Optional[Path]:
    if url in state.visited_assets:
        return None
    if url.startswith("data:"):
        return None
    state.visited_assets.add(url)
    got = polite_get(state, url)
    if not got:
        return None
    data, content_type, final_url = got
    kind = guess_kind(final_url, content_type)
    folder = state.out_dir / "assets" / (subdir or kind)
    folder.mkdir(parents=True, exist_ok=True)
    name = safe_name(final_url)
    # Ensure extension
    if "." not in name:
        if kind == "svg":
            name += ".svg"
        elif kind == "gif":
            name += ".gif"
        elif "jpeg" in content_type or "jpg" in content_type:
            name += ".jpg"
        elif "png" in content_type:
            name += ".png"
        elif "webp" in content_type:
            name += ".webp"
        elif kind == "css":
            name += ".css"
        elif kind == "font" and "woff2" in content_type:
            name += ".woff2"
    dest = folder / name
    if dest.exists():
        digest = hashlib.sha1(final_url.encode()).hexdigest()[:8]
        dest = folder / f"{dest.stem}_{digest}{dest.suffix}"
    dest.write_bytes(data)
    meta = {
        "url": url,
        "final_url": final_url,
        "path": str(dest.relative_to(state.out_dir)).replace("\\", "/"),
        "bytes": len(data),
        "content_type": content_type,
        "kind": kind,
    }
    state.downloaded.append(meta)
    log(f"  ↓ {kind}: {dest.name} ({len(data)} bytes)")
    return dest


def should_follow_page(url: str, state: CrawlState) -> bool:
    if not same_site(url, state.base_netloc):
        return False
    parsed = urllib.parse.urlparse(url)
    path = parsed.path.lower()
    if any(
        skip in path
        for skip in (
            "/wp-json",
            "/xmlrpc.php",
            "/feed",
            "/wp-admin",
            "/wp-login",
            "/cart",
            "/checkout",
        )
    ):
        return False
    if any(path.endswith(ext) for ext in ASSET_EXT | FONT_EXT | {".css", ".js", ".map", ".pdf", ".zip"}):
        return False
    clean = urllib.parse.urlunparse((parsed.scheme, parsed.netloc, parsed.path, "", "", ""))
    return clean not in state.visited_pages


def normalize_page_url(url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    path = parsed.path or "/"
    if not path.endswith("/") and "." not in Path(path).name:
        # keep as-is
        pass
    return urllib.parse.urlunparse((parsed.scheme, parsed.netloc, path, "", parsed.query, ""))


def crawl_page(state: CrawlState, url: str, queue: list[str]) -> None:
    norm = normalize_page_url(url)
    if norm in state.visited_pages:
        return
    if len(state.visited_pages) >= state.max_pages:
        return
    state.visited_pages.add(norm)
    log(f"→ page ({len(state.visited_pages)}/{state.max_pages}): {norm}")
    got = polite_get(state, norm)
    if not got:
        return
    data, content_type, final_url = got
    if "html" not in content_type.lower() and not data.lstrip()[:20].lower().startswith((b"<!doctype", b"<html")):
        log(f"  skip non-html: {content_type}")
        return
    try:
        html = data.decode("utf-8", errors="replace")
    except Exception:
        html = data.decode("latin-1", errors="replace")

    page = parse_html(html, final_url)
    state.pages.append(page)

    # Inline CSS
    for i, css in enumerate(page.get("inline_styles") or []):
        key = f"{final_url}#inline-{i}"
        state.css_texts[key] = css

    # External CSS
    for href in page.get("stylesheets") or []:
        css_url = abs_url(final_url, href)
        if not css_url or css_url in state.css_texts:
            continue
        css_got = polite_get(state, css_url)
        if not css_got:
            continue
        css_bytes, css_ct, css_final = css_got
        css_text = css_bytes.decode("utf-8", errors="replace")
        state.css_texts[css_final] = css_text
        # Save CSS file
        download_asset(state, css_final, "css")
        # Nested imports / font/image urls
        for asset in extract_css_urls(css_text, css_final):
            kind = guess_kind(asset)
            if kind in {"image", "svg", "gif", "font"} or asset.lower().endswith(".css"):
                if asset.lower().endswith(".css") and asset not in state.css_texts:
                    nested = polite_get(state, asset)
                    if nested:
                        nb, _, nf = nested
                        state.css_texts[nf] = nb.decode("utf-8", errors="replace")
                        download_asset(state, nf, "css")
                else:
                    download_asset(state, asset, kind if kind != "other" else "misc")

    # Page assets
    for asset_url in collect_asset_urls(page, final_url):
        kind = guess_kind(asset_url)
        download_asset(state, asset_url, kind if kind != "other" else "misc")

    # Inline SVGs dump
    if BeautifulSoup is not None:
        soup = BeautifulSoup(html, "html.parser")
        svg_dir = state.out_dir / "assets" / "inline-svg"
        svg_dir.mkdir(parents=True, exist_ok=True)
        for idx, svg in enumerate(soup.find_all("svg")):
            raw = str(svg)
            if len(raw) < 40:
                continue
            digest = hashlib.sha1(raw.encode("utf-8")).hexdigest()[:12]
            dest = svg_dir / f"inline_{idx:03d}_{digest}.svg"
            # wrap fragment if needed
            content = raw if raw.strip().startswith("<svg") else f"<svg xmlns='http://www.w3.org/2000/svg'>{raw}</svg>"
            dest.write_text(content, encoding="utf-8")
            state.downloaded.append(
                {
                    "url": f"{final_url}#svg-{idx}",
                    "final_url": f"{final_url}#svg-{idx}",
                    "path": str(dest.relative_to(state.out_dir)).replace("\\", "/"),
                    "bytes": len(content.encode("utf-8")),
                    "content_type": "image/svg+xml",
                    "kind": "inline-svg",
                }
            )

    # Enqueue internal links
    for href in page.get("links") or []:
        u = abs_url(final_url, href)
        if not u:
            continue
        u = normalize_page_url(u)
        if should_follow_page(u, state) and u not in queue:
            queue.append(u)


def write_reports(state: CrawlState) -> None:
    design = analyze_css(state.css_texts)
    # Class-name motion hints from HTML
    class_motion = sorted(
        {
            c
            for page in state.pages
            for c in page.get("classes") or []
            if re.search(
                r"(anim|fade|slide|motion|parallax|transition|hover|swiper|aos|wow|lottie|marquee|float|pulse|spin|bounce|reveal)",
                c,
                re.I,
            )
        }
    )
    design["html_motion_classes"] = class_motion
    design["script_srcs"] = sorted(
        {
            abs_url(p["url"], s) or s
            for p in state.pages
            for s in p.get("scripts") or []
        }
    )

    structure = {
        "site": f"https://{state.base_netloc}/",
        "pages_crawled": len(state.pages),
        "pages": [
            {
                "url": p["url"],
                "title": p.get("title"),
                "html_lang": p.get("html_lang"),
                "body_classes": p.get("body_classes"),
                "outline": p.get("outline"),
                "structure_tree": p.get("structure_tree"),
                "ids": p.get("ids"),
                "classes_sample": (p.get("classes") or [])[:200],
                "inline_svg_count": p.get("inline_svg_count"),
            }
            for p in state.pages
        ],
    }

    summary = {
        "source": f"https://{state.base_netloc}/",
        "pages_crawled": len(state.pages),
        "assets_downloaded": len(state.downloaded),
        "stylesheets_parsed": len(state.css_texts),
        "errors": state.errors,
        "design": {
            "font_families": design.get("font_families"),
            "css_variable_count": len(design.get("css_variables") or {}),
            "color_count": len(design.get("colors") or []),
            "keyframes": design.get("keyframes"),
            "animation_rule_count": len(design.get("animations") or []),
            "transition_rule_count": len(design.get("transitions") or []),
            "motion_keywords_detected": design.get("motion_keywords_detected"),
            "html_motion_classes": design.get("html_motion_classes"),
        },
        "downloaded_by_kind": {},
    }
    for item in state.downloaded:
        summary["downloaded_by_kind"][item["kind"]] = summary["downloaded_by_kind"].get(item["kind"], 0) + 1

    (state.out_dir / "summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    (state.out_dir / "design_tokens.json").write_text(json.dumps(design, indent=2, ensure_ascii=False), encoding="utf-8")
    (state.out_dir / "structure.json").write_text(json.dumps(structure, indent=2, ensure_ascii=False), encoding="utf-8")
    (state.out_dir / "downloads_manifest.json").write_text(
        json.dumps(state.downloaded, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    # Human-readable markdown report
    lines = [
        f"# Design crawl — {state.base_netloc}",
        "",
        f"- Pages crawled: **{len(state.pages)}**",
        f"- Assets downloaded: **{len(state.downloaded)}**",
        f"- Stylesheets parsed: **{len(state.css_texts)}**",
        "",
        "## Fonts",
        "",
    ]
    for f in design.get("font_families") or []:
        lines.append(f"- `{f}`")
    lines += ["", "## Keyframes / animation names", ""]
    for k in design.get("keyframes") or []:
        lines.append(f"- `{k}`")
    lines += ["", "## Motion keywords", ""]
    for k in design.get("motion_keywords_detected") or []:
        lines.append(f"- {k}")
    lines += ["", "## HTML motion-related classes", ""]
    for c in class_motion[:80]:
        lines.append(f"- `.{c}`")
    lines += ["", "## CSS variables (sample)", ""]
    for name, value in list((design.get("css_variables") or {}).items())[:80]:
        lines.append(f"- `{name}: {value}`")
    lines += ["", "## Page titles", ""]
    for p in state.pages:
        lines.append(f"- [{p.get('title') or '(untitled)'}]({p.get('url')})")
    (state.out_dir / "REPORT.md").write_text("\n".join(lines), encoding="utf-8")
    log(f"\nWrote reports to {state.out_dir}")


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Crawl markazalsalam.com for design/system assets")
    parser.add_argument("--url", default=DEFAULT_URL, help="Start URL")
    parser.add_argument(
        "--out",
        default=str(Path(__file__).resolve().parent / "output"),
        help="Output directory",
    )
    parser.add_argument("--max-pages", type=int, default=20, help="Max HTML pages to crawl")
    parser.add_argument("--delay", type=float, default=0.6, help="Delay between requests (seconds)")
    args = parser.parse_args(argv)

    if BeautifulSoup is None:
        log("Warning: beautifulsoup4 not installed — using limited stdlib HTML parser.")
        log("Install with: pip install -r requirements.txt")

    start = args.url.rstrip("/") + "/"
    parsed = urllib.parse.urlparse(start)
    if not parsed.scheme or not parsed.netloc:
        log("Invalid --url")
        return 2

    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "assets").mkdir(exist_ok=True)

    state = CrawlState(
        base_netloc=parsed.netloc.lower(),
        out_dir=out_dir,
        delay=max(0.0, args.delay),
        max_pages=max(1, args.max_pages),
    )

    queue = [normalize_page_url(start)]
    while queue and len(state.visited_pages) < state.max_pages:
        crawl_page(state, queue.pop(0), queue)

    write_reports(state)
    log(
        f"Done. pages={len(state.pages)} assets={len(state.downloaded)} "
        f"css={len(state.css_texts)} errors={len(state.errors)}"
    )
    return 0 if state.pages else 1


if __name__ == "__main__":
    sys.exit(main())
