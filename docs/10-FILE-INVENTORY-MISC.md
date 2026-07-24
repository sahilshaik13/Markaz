# 10 — File Inventory: Migrations & scripts

Generated inventory of `supabase` (5 files).

| Path | Role |
|------|------|
| `supabase/migrations/001_init.sql` | SQL schema migration |
| ↳ size | 6512 bytes; suffix `.sql` |
| `supabase/migrations/002_auto_join_and_clicks.sql` | SQL schema migration |
| ↳ size | 873 bytes; suffix `.sql` |
| `supabase/migrations/003_lesson_media_fields.sql` | SQL schema migration |
| ↳ size | 255 bytes; suffix `.sql` |
| `supabase/migrations/004_bunny_video_id.sql` | SQL schema migration |
| ↳ size | 131 bytes; suffix `.sql` |
| `supabase/migrations/005_lesson_materials.sql` | SQL schema migration |
| ↳ size | 162 bytes; suffix `.sql` |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `migrations` | 5 |

# Scripts

Generated inventory of `scripts` (7 files).

| Path | Role |
|------|------|
| `scripts/build-documentation.ps1` | Project file (.ps1) |
| ↳ size | 2428 bytes; suffix `.ps1` |
| ↳ note | # Concatenate docs/*.md into DOCUMENTATION.md and print line count. |
| `scripts/generate-docs-appendices.py` | Python module: generate-docs-appendices |
| ↳ size | 6195 bytes; suffix `.py` |
| ↳ symbols | `def read`, `def write`, `def flatten`, `def i18n`, `def packages`, `def write_index`, `def main` |
| ↳ note | #!/usr/bin/env python3 |
| `scripts/generate-docs-handbooks.py` | Python module: generate-docs-handbooks |
| ↳ size | 4069 bytes; suffix `.py` |
| ↳ symbols | `def write`, `def route_handbook`, `def client_handbook`, `def main` |
| ↳ note | #!/usr/bin/env python3 |
| `scripts/generate-docs.py` | Python module: generate-docs |
| ↳ size | 68999 bytes; suffix `.py` |
| ↳ symbols | `def read`, `def write`, `def role_for`, `def walk_files`, `def inventory_md`, `def parse_create_tables`, `def parse_alters`, `def openapi_docs`, `def database_md`, `def performance_md`, `def overview_md`, `def repo_layout_md`, `def cms_md`, `def student_md`, `def data_flows_md`, `def env_ops_md`, `def extract_symbols`, `def source_listing_md`, `def flatten_json_keys`, `def i18n_md`, `def package_deps_md`, `def index_md`, `def main` |
| ↳ note | #!/usr/bin/env python3 |
| `scripts/markazalsalam_crawl/crawl_site.py` | Python module: crawl_site |
| ↳ size | 33038 bytes; suffix `.py` |
| ↳ symbols | `class CrawlState`, `def log`, `def abs_url`, `def iri_to_uri`, `def same_site`, `def safe_name`, `def fetch`, `def polite_get`, `class OutlineParser`, `def parse_html`, `def parse_html_bs4`, `def build_section_tree`, `def split_srcset`, `def collect_asset_urls`, `def extract_css_urls`, `def analyze_css`, `def guess_kind`, `def download_asset`, `def should_follow_page`, `def normalize_page_url`, `def crawl_page`, `def write_reports`, `def main` |
| ↳ note | #!/usr/bin/env python3 |
| `scripts/markazalsalam_crawl/output/REPORT.md` | Project file (.md) |
| ↳ size | 7216 bytes; suffix `.md` |
| ↳ note | # Design crawl — markazalsalam.com |
| `scripts/start-api.ps1` | Project file (.ps1) |
| ↳ size | 1032 bytes; suffix `.ps1` |
| ↳ note | # Start Markaz FastAPI BFF on :8000 (reloads on code change). |

## Directory rollup

| Top-level folder | File count |
|------------------|------------|
| `(root)` | 5 |
| `markazalsalam_crawl` | 2 |
