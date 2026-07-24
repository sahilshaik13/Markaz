# Markaz demo stack

## Backend (shared)
```powershell
cd d:\Markaz\backend
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python scripts\bootstrap_db.py
.\.venv\Scripts\uvicorn server:app --reload --port 8000
```

## Frontends
Set `REACT_APP_BACKEND_URL=http://localhost:8000` in each app's `.env` (already added).

```powershell
cd d:\Markaz\cms-al-salam-islamic-centre\frontend
npm start

cd d:\Markaz\al-salam-islamic-centre\frontend
npm start
```

## Demo auth
Any email + password. First time creates account; same pair resumes profile (gender / convert / memberships).
CMS login uses `role=admin`. Student login uses `role=student`.
