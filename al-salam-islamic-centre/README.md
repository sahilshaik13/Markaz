# Markaz Al Salam Academy

Frontend prototype for **Markaz Al Salam Academy / Al Salam Islamic Centre** — a 13-screen Islamic learning app with English and Arabic (RTL) support. The UI runs on mock data in the browser; no live API is required.

## Project structure

```
al-salam-islamic-centre/
├── frontend/              # React 19 app (CRA + Craco + Tailwind)
│   ├── public/
│   ├── src/
│   │   ├── components/    # UI, headers, layout, shadcn-style primitives
│   │   ├── context/       # App state, viewport (mobile vs desktop)
│   │   ├── data/        # mockData.js
│   │   ├── hooks/
│   │   ├── screens/       # <Screen>/Mobile.jsx, Desktop.jsx, index.jsx
│   │   └── styles/      # mobile.css, desktop.css
│   └── package.json
├── backend/               # FastAPI + MongoDB scaffold (optional; unused by UI)
├── vercel.json            # Vercel deploy config (SPA + frontend/build)
└── README.md
```

## Prerequisites

- **Node.js** 18+ (22 works; `ajv` is listed as a dev dependency for CRA on newer Node)
- **npm**
- **Python 3.10+** — only if you run the backend

## Quick start (frontend)

```bash
cd frontend
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The app redirects `/` to `/login`.

### Mock auth

- Any phone number on the login screen
- Any 6-digit OTP
- Any access code on the access-code screen

### Scripts

| Command         | Description            |
|-----------------|------------------------|
| `npm start`     | Development server     |
| `npm run build` | Production build       |
| `npm test`      | Tests (Craco / Jest)   |

`frontend/.npmrc` sets `legacy-peer-deps=true` because React 19 and `react-day-picker@8` have overlapping peer ranges.

## Deploy on Vercel

Root `vercel.json` uses **Vercel Services** (`experimentalServices`) to deploy frontend and backend from one project:

| Service | Root | Routes | Framework |
|---------|------|--------|-----------|
| `frontend` | `frontend/` | `/` | Create React App |
| `backend` | `backend/` | `/_/backend` | FastAPI (`server.py`) |

`frontend/vercel.json` adds SPA rewrites (React Router) and long-cache headers for `/static/*`.

### Steps

1. Import this repository in [Vercel](https://vercel.com).
2. Set the project **Framework Preset** to **Services** (required for `experimentalServices`).
3. Leave **Root Directory** as the repository root (`.`).
4. Deploy.

### Environment variables (backend)

The UI does not call the API yet. If you enable the backend service, set these in Vercel:

| Variable | Example |
|----------|---------|
| `MONGO_URL` | `mongodb+srv://...` |
| `DB_NAME` | `al_salam` |
| `CORS_ORIGINS` | `https://your-app.vercel.app` |

API routes are served under `/_/backend/api/` (e.g. `/_/backend/api/status`).

### Local multi-service dev

```bash
vercel dev -L
```

### Local production preview

```bash
cd frontend
npm run build
npx serve -s build
```

## Backend (optional)

FastAPI + Motor/MongoDB starter. The frontend does not call it yet.

```bash
cd backend
python -m pip install -r requirements.txt
```

Create `backend/.env`:

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=al_salam
CORS_ORIGINS=http://localhost:3000
```

```bash
uvicorn server:app --reload --port 8000
```

## Routes

| Route | Screen |
|-------|--------|
| `/login` | Login |
| `/otp` | OTP verification |
| `/access-code` | Access code |
| `/onboarding` | Onboarding |
| `/communities` | Communities |
| `/invite-result` | Invite result |
| `/dashboard` | Dashboard (communities & courses) |
| `/course/:id` | Course detail (modules & lessons) |
| `/course/:id/lesson/:lessonId` | Lesson player |
| `/course/:id/test/:testId` | Test attempt |
| `/live-classes` | Live classes |
| `/profile` | Profile |

**Mock data:** `frontend/src/data/mockData.js` (courses, communities, modules, tests, etc.)  
**App state:** `frontend/src/context/AppContext.jsx` (language, user, translations)

## Responsive layout (mobile vs desktop)

The UI uses **separate mobile and desktop components**, not a single tree with `md:` breakpoints, so iPhone SE layouts do not fight laptop styles.

| Piece | Location |
|-------|----------|
| Breakpoint (≤767 / ≥768) | `frontend/src/constants/breakpoints.js` |
| Viewport class on `<html>` | `frontend/src/context/ViewportContext.jsx` |
| `mobile` / `desktop` switch | `frontend/src/components/layout/Responsive.jsx` |
| Screen implementations | `frontend/src/screens/<Name>/Mobile.jsx`, `Desktop.jsx` |
| Global compact / desktop rules | `frontend/src/styles/mobile.css`, `desktop.css` |

**Mobile (≤767px):** compact type, tighter gutters, 48px header, bottom tab bar on main app routes.  
**Desktop (≥768px):** ~20% denser scale via `desktop.css` (12.8px root, scaled px tokens), hover states, no bottom tab bar.

Test mobile in DevTools with **iPhone SE** (375×667) or a viewport under 768px wide.

### Mobile bottom navigation

Shown on: `/dashboard`, `/course/*`, `/live-classes`, `/profile`.

## Tech stack

- React 19, React Router 7
- Tailwind CSS, Radix UI / shadcn-style components (`frontend/src/components/ui/`)
- Craco — path alias `@/` → `src/`
- Lucide icons, Sonner toasts
- FastAPI, Motor, MongoDB (backend scaffold)

## Development notes

- **Path alias:** import from `@/components/...`, `@/screens/...`, etc.
- **Page transitions:** `frontend/src/components/PageTransition.jsx` (fade on mobile, slide on desktop).
- **Headers:** `AuthHeader` (auth flow), `DashboardHeader` (app shell).
- **Git:** root `.gitignore` covers `node_modules`, `frontend/build`, `.env`, `.vercel`, Python venv, and IDE files.

## License

Private — Al Salam Islamic Centre.
