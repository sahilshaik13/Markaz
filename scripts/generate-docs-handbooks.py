#!/usr/bin/env python3
"""Generate route + client API/hooks handbooks (excerpts only — no full-tree dumps)."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"


def write(path: Path, lines: list[str]) -> None:
    text = "\n".join(lines).rstrip() + "\n"
    path.write_text(text, encoding="utf-8")
    print(f"  wrote {path.relative_to(ROOT)} ({text.count(chr(10))} lines)")


def route_handbook() -> None:
    lines = [
        "# 04b — Route handbook (handlers only)",
        "",
        "Excerpts of FastAPI handlers under `backend/app` (decorator + signature + short body).",
        "Full modules live in the repo — this volume does not re-embed entire files.",
        "",
    ]
    root = ROOT / "backend" / "app"
    for f in sorted(root.rglob("*.py")):
        text = f.read_text(encoding="utf-8", errors="replace")
        matches = list(
            re.finditer(
                r"((?:@router\.(?:get|post|put|patch|delete)\([^\n]*\n)(?:@[^\n]+\n)*)"
                r"(async def|def) (\w+)\((.*?)\):",
                text,
                re.S,
            )
        )
        if not matches:
            continue
        lines += [f"## `{f.relative_to(ROOT).as_posix()}`", ""]
        for m in matches:
            after = text[m.end() :]
            body_lines = []
            for row in after.splitlines()[:35]:
                if row.startswith(("def ", "async def ", "@router.")):
                    break
                body_lines.append(row)
            lines += [
                f"### `{m.group(3)}`",
                "",
                "```python",
                m.group(0).rstrip(),
                *body_lines,
                "```",
                "",
            ]
    write(DOCS / "04b-ROUTE-HANDBOOK.md", lines)


def client_handbook() -> None:
    lines = [
        "# 13 — Client API and hooks excerpts",
        "",
        "Short excerpts from CMS `api.js`, student `studentApi.js`, and hooks.",
        "Does not duplicate full source trees.",
        "",
    ]
    api_path = ROOT / "cms-al-salam-islamic-centre" / "frontend" / "src" / "lib" / "api.js"
    api = api_path.read_text(encoding="utf-8", errors="replace")
    lines += ["## CMS `api.js` methods", ""]
    for m in re.finditer(r"^\s{2}(\w+)\s*:\s*(async\s*)?\([^)]*\)\s*=>", api, re.M):
        name = m.group(1)
        chunk = api[m.start() : m.start() + 500].splitlines()[:12]
        lines += [f"### `{name}`", "", "```javascript", *chunk, "```", ""]

    stu_path = ROOT / "al-salam-islamic-centre" / "frontend" / "src" / "lib" / "studentApi.js"
    stu = stu_path.read_text(encoding="utf-8", errors="replace")
    lines += ["## Student `studentApi.js` methods", ""]
    for m in re.finditer(r"^\s{2}(async\s+)?(\w+)\s*\(", stu, re.M):
        name = m.group(2)
        if name in {"if", "for", "while", "switch", "catch"}:
            continue
        chunk = stu[m.start() : m.start() + 450].splitlines()[:12]
        lines += [f"### `{name}`", "", "```javascript", *chunk, "```", ""]

    for label, base in [
        ("CMS hooks", ROOT / "cms-al-salam-islamic-centre" / "frontend" / "src" / "hooks"),
        ("Student hooks", ROOT / "al-salam-islamic-centre" / "frontend" / "src" / "hooks"),
    ]:
        lines += [f"## {label}", ""]
        files = sorted(base.glob("*.js")) + sorted(base.glob("*.jsx"))
        for f in files:
            text = f.read_text(encoding="utf-8", errors="replace")
            rows = text.splitlines()[:45]
            lines += [f"### `{f.relative_to(ROOT).as_posix()}`", "", "```javascript", *rows]
            if text.count("\n") > 45:
                lines.append("// …")
            lines += ["```", ""]

    write(DOCS / "13-CLIENT-API-AND-HOOKS.md", lines)


def main() -> None:
    DOCS.mkdir(parents=True, exist_ok=True)
    route_handbook()
    client_handbook()


if __name__ == "__main__":
    main()
