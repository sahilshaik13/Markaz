#!/usr/bin/env python3
"""Generate non-source doc appendices (i18n + package deps + index)."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
BACKEND = ROOT / "backend"
CMS_SRC = ROOT / "cms-al-salam-islamic-centre" / "frontend" / "src"
STU_SRC = ROOT / "al-salam-islamic-centre" / "frontend" / "src"


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8", errors="replace")


def write(p: Path, content: str) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    if not content.endswith("\n"):
        content += "\n"
    p.write_text(content, encoding="utf-8")
    print(f"  wrote {p.relative_to(ROOT)} ({content.count(chr(10))} lines)")


def flatten(obj, prefix=""):
    rows = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            key = f"{prefix}.{k}" if prefix else str(k)
            if isinstance(v, (dict, list)):
                rows.extend(flatten(v, key))
            else:
                val = str(v).replace("\n", " ")
                rows.append((key, val[:160]))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            key = f"{prefix}[{i}]"
            if isinstance(v, (dict, list)):
                rows.extend(flatten(v, key))
            else:
                rows.append((key, str(v)[:160]))
    return rows


def i18n() -> str:
    lines = ["# 11 — i18n Key Inventory", ""]
    for label, path in [
        ("CMS English", CMS_SRC / "i18n" / "en.json"),
        ("CMS Arabic", CMS_SRC / "i18n" / "ar.json"),
    ]:
        lines += [f"## {label}", ""]
        data = json.loads(read(path))
        rows = flatten(data)
        lines += [f"Total keys: **{len(rows)}**", "", "| Key | Value |", "|-----|-------|"]
        for k, v in rows:
            v_esc = v.replace("|", "\\|")
            lines.append(f"| `{k}` | {v_esc} |")
        lines.append("")
    return "\n".join(lines)


def packages() -> str:
    lines = ["# 12 — Package Dependencies", ""]
    for pkg in [
        ROOT / "cms-al-salam-islamic-centre" / "frontend" / "package.json",
        ROOT / "al-salam-islamic-centre" / "frontend" / "package.json",
    ]:
        data = json.loads(read(pkg))
        lines += [f"## `{pkg.relative_to(ROOT).as_posix()}`", ""]
        for section in ("dependencies", "devDependencies", "scripts"):
            block = data.get(section) or {}
            lines += [f"### {section}", "", "| Key | Value |", "|-----|-------|"]
            for k, v in sorted(block.items()):
                lines.append(f"| `{k}` | `{v}` |")
            lines.append("")
        lines += ["### Full package.json", "", "```json", json.dumps(data, indent=2), "```", ""]
    req = BACKEND / "requirements.txt"
    if req.exists():
        lines += ["## Backend requirements.txt", "", "```", read(req).rstrip(), "```", ""]
        for i, row in enumerate(read(req).splitlines(), 1):
            raw = row.strip()
            if raw and not raw.startswith("#"):
                lines.append(f"- Line {i}: `{raw}`")
        lines.append("")
    return "\n".join(lines)


def write_index() -> None:
    catalog = [
        ("00-INDEX.md", "This index"),
        ("01-SYSTEM-OVERVIEW.md", "Architecture, ports, product invariants"),
        ("02-REPOSITORY-LAYOUT.md", "Monorepo layout and backend/supabase trees"),
        ("03-DATABASE.md", "Current DB structure, migrations, ERD, indexes"),
        ("04-BACKEND.md", "FastAPI modules and endpoint index"),
        ("05-CMS.md", "CMS routes, hooks, people, uploads"),
        ("06-STUDENT-APP.md", "Student routes, contexts, flows"),
        ("07-DATA-FLOWS.md", "End-to-end sequences"),
        ("08-ENV-AND-OPS.md", "Env keys, ports, ops"),
        ("09-API-REFERENCE.md", "Per-endpoint OpenAPI reference"),
        ("10-FILE-INVENTORY-BACKEND.md", "Backend file inventory"),
        ("10-FILE-INVENTORY-CMS.md", "CMS src inventory"),
        ("10-FILE-INVENTORY-STUDENT.md", "Student src inventory"),
        ("10-FILE-INVENTORY-MISC.md", "Migrations & scripts inventory"),
        ("11-I18N-KEYS.md", "Flattened i18n keys"),
        ("12-PACKAGE-DEPS.md", "package.json and requirements"),
        ("04b-ROUTE-HANDBOOK.md", "Backend route handler excerpts"),
        ("13-CLIENT-API-AND-HOOKS.md", "CMS/student API + hooks excerpts"),
        ("14-VERCEL-BACKEND.md", "Deploy Markaz API on Vercel"),
        ("15-PERFORMANCE.md", "Free-tier latency causes and mitigations"),
    ]
    lines = [
        "# 00 — Markaz Documentation Index",
        "",
        "Exhaustive reference for the Markaz Al Salam stack (CMS, student app, FastAPI BFF, Supabase).",
        "",
        "## Volumes",
        "",
        "| # | File | Description |",
        "|---|------|-------------|",
    ]
    for i, (fname, desc) in enumerate(catalog):
        lines.append(f"| {i:02d} | [{fname}](./{fname}) | {desc} |")
    lines += [
        "",
        "## Quick links",
        "",
        "- Architecture: [01-SYSTEM-OVERVIEW.md](./01-SYSTEM-OVERVIEW.md)",
        "- Schema: [03-DATABASE.md](./03-DATABASE.md)",
        "- Performance: [15-PERFORMANCE.md](./15-PERFORMANCE.md)",
        "- API: [09-API-REFERENCE.md](./09-API-REFERENCE.md)",
        "- Concatenated book: [`../DOCUMENTATION.md`](../DOCUMENTATION.md)",
        "",
        "## Regenerating",
        "",
        "1. Ensure API is running if refreshing OpenAPI (`docs/_openapi.json`).",
        "2. `python scripts/generate-docs.py`",
        "3. `python scripts/generate-docs-appendices.py`",
        "4. `powershell -File scripts/build-documentation.ps1`",
        "",
        "Note: documentation inventories list paths and roles; they do **not** re-embed full source trees.",
        "",
    ]
    write(DOCS / "00-INDEX.md", "\n".join(lines))


def main() -> None:
    write(DOCS / "11-I18N-KEYS.md", i18n())
    write(DOCS / "12-PACKAGE-DEPS.md", packages())
    # Keep handbooks if present (generated alongside); refresh index either way.
    write_index()
    total = sum(
        (1 + read(p).count("\n"))
        for p in DOCS.glob("*.md")
        if not p.name.startswith("_")
    )
    print(f"docs/*.md total lines ~ {total}")


if __name__ == "__main__":
    main()
