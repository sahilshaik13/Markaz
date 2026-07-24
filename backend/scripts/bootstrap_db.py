from pathlib import Path
import os
import sys
import time

from dotenv import load_dotenv
import psycopg

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT.parent / ".env", override=True)
sys.path.insert(0, str(ROOT))

url = os.environ["DATABASE_URL"]
with psycopg.connect(url) as conn:
    cur = conn.execute(
        "select tablename from pg_tables where schemaname='public' order by 1"
    )
    print("tables:", [r[0] for r in cur.fetchall()])
    conn.execute("NOTIFY pgrst, 'reload schema'")
    conn.commit()

print("notified reload")
time.sleep(3)

from app.db import get_sb, seed_if_empty

seed_if_empty()
print(get_sb().table("communities").select("id,name,gender").execute().data)
