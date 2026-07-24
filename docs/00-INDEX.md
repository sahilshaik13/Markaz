# 00 — Markaz Documentation Index

Exhaustive reference for the Markaz Al Salam stack (CMS, student app, FastAPI BFF, Supabase).

## Volumes

| # | File | Description |
|---|------|-------------|
| 00 | [00-INDEX.md](./00-INDEX.md) | This index |
| 01 | [01-SYSTEM-OVERVIEW.md](./01-SYSTEM-OVERVIEW.md) | Architecture, ports, product invariants |
| 02 | [02-REPOSITORY-LAYOUT.md](./02-REPOSITORY-LAYOUT.md) | Monorepo layout and backend/supabase trees |
| 03 | [03-DATABASE.md](./03-DATABASE.md) | Current DB structure, migrations, ERD, indexes |
| 04 | [04-BACKEND.md](./04-BACKEND.md) | FastAPI modules and endpoint index |
| 05 | [05-CMS.md](./05-CMS.md) | CMS routes, hooks, people, uploads |
| 06 | [06-STUDENT-APP.md](./06-STUDENT-APP.md) | Student routes, contexts, flows |
| 07 | [07-DATA-FLOWS.md](./07-DATA-FLOWS.md) | End-to-end sequences |
| 08 | [08-ENV-AND-OPS.md](./08-ENV-AND-OPS.md) | Env keys, ports, ops |
| 09 | [09-API-REFERENCE.md](./09-API-REFERENCE.md) | Per-endpoint OpenAPI reference |
| 10 | [10-FILE-INVENTORY-BACKEND.md](./10-FILE-INVENTORY-BACKEND.md) | Backend file inventory |
| 11 | [10-FILE-INVENTORY-CMS.md](./10-FILE-INVENTORY-CMS.md) | CMS src inventory |
| 12 | [10-FILE-INVENTORY-STUDENT.md](./10-FILE-INVENTORY-STUDENT.md) | Student src inventory |
| 13 | [10-FILE-INVENTORY-MISC.md](./10-FILE-INVENTORY-MISC.md) | Migrations & scripts inventory |
| 14 | [11-I18N-KEYS.md](./11-I18N-KEYS.md) | Flattened i18n keys |
| 15 | [12-PACKAGE-DEPS.md](./12-PACKAGE-DEPS.md) | package.json and requirements |
| 16 | [04b-ROUTE-HANDBOOK.md](./04b-ROUTE-HANDBOOK.md) | Backend route handler excerpts |
| 17 | [13-CLIENT-API-AND-HOOKS.md](./13-CLIENT-API-AND-HOOKS.md) | CMS/student API + hooks excerpts |
| 18 | [14-VERCEL-BACKEND.md](./14-VERCEL-BACKEND.md) | Deploy Markaz API on Vercel |
| 19 | [15-PERFORMANCE.md](./15-PERFORMANCE.md) | Free-tier latency causes and mitigations |

## Quick links

- Architecture: [01-SYSTEM-OVERVIEW.md](./01-SYSTEM-OVERVIEW.md)
- Schema: [03-DATABASE.md](./03-DATABASE.md)
- Performance: [15-PERFORMANCE.md](./15-PERFORMANCE.md)
- API: [09-API-REFERENCE.md](./09-API-REFERENCE.md)
- Concatenated book: [`../DOCUMENTATION.md`](../DOCUMENTATION.md)

## Regenerating

1. Ensure API is running if refreshing OpenAPI (`docs/_openapi.json`).
2. `python scripts/generate-docs.py`
3. `python scripts/generate-docs-appendices.py`
4. `powershell -File scripts/build-documentation.ps1`

Note: documentation inventories list paths and roles; they do **not** re-embed full source trees.
