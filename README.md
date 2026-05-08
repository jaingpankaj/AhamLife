# AhamLife — Family Health Portal

A full-stack family health management web application built with **React** (frontend) and **Python FastAPI** (backend).

---

### Database

- **Default:** **SQLite** (`backend/data/ahamlife.db`), created on first run. Good for local dev and demos; no separate server.
- **Production / team standard:** set **`DATABASE_URL`** to **PostgreSQL** (SQLAlchemy URL). Example: `postgresql+psycopg://user:pass@host:5432/ahamlife` (install `psycopg[binary]` — see comment in `requirements.txt`).
- Tables: `users` (email + bcrypt password), `family_members`, `appointments`, `prescriptions`, `prescription_medicines`, `reminders`, `member_health_metrics`. Deleting a family member cascades to related rows (not user accounts).

### Where to change behavior

| Concern | Location |
|--------|----------|
| HTTP routes, OpenAPI tags | `backend/app/api/v1/endpoints/*.py` |
| Validation / API shapes | `backend/app/schemas/` |
| Business rules & queries | `backend/app/services/` |
| Tables & relationships | `backend/app/models/` |
| Demo OCR / future Textract | `backend/app/services/ocr_service.py` |
| Initial data | `backend/app/db/seed.py` |
| Password hashing / JWT | `backend/app/core/security.py` |
| Auth HTTP routes | `backend/app/api/v1/endpoints/auth.py` |

---

## Features

| Feature | Description |
|---|---|
| **Dashboard** | Family health overview, stats, upcoming appointments, missed reminders, health metrics (BP, HR, BMI) |
| **Family Members** | Add/remove family members with avatar, relation, age, blood group; alert badges |
| **Appointments** | Book doctor appointments per family member; filter by status/member; doctor notes per appointment |
| **Prescriptions** | View prescriptions; scan prescription image (demo OCR extracts medicines); save to records |
| **Reminders** | Set medicine reminders per family member; dismiss missed alerts; delete reminders |

---

## Getting Started

Use a Python virtual environment (recommended):

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Run this from the **`backend`** directory so the `app` package resolves. Optional: `DATABASE_URL=postgresql+psycopg://...` before `uvicorn` for Postgres.

API: `http://localhost:8000` — Swagger: `http://localhost:8000/docs`

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173` — During `npm run dev`, requests to `/api/*` are proxied to `http://127.0.0.1:8000` (see `frontend/vite.config.js`).

### Production build (frontend)

The Vite dev proxy is not used in production. Set the API base URL when building:

```bash
cd frontend
set VITE_API_URL=https://your-api.example.com   # Windows cmd
# export VITE_API_URL=https://your-api.example.com   # bash
npm run build
```

Serve the `frontend/dist` static files from any static host; ensure CORS on the API allows that origin. Set **`CORS_ORIGINS`** on the API (comma-separated URLs) when not using `*` with credentials.

---

## Authentication (JWT)

The API uses **Bearer JWT** (HS256). Passwords are stored with **bcrypt** (`passlib`).

**Signing key (no setup required):** If you do not set `JWT_SECRET_KEY`, the server **creates a random secret** on first start and saves it in **`backend/data/.jwt_secret`**. The same file is used to **validate** tokens on later requests, so login → token → API calls work with **no `.env` and no manual keys**. (Optional: set `JWT_SECRET_KEY` in the environment to override, e.g. in Kubernetes secrets.)

**Public routes (no token):**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Email + password → `{ access_token, token_type, expires_in }` |
| POST | `/api/auth/register` | Create user (if enabled) → JWT + `user` in one response |

**Protected routes:** all other `/api/*` routes require header `Authorization: Bearer <access_token>`, including `GET /api/auth/me` (current user profile).

**Optional environment variables** (see [`backend/.env.example`](backend/.env.example) — you do not need a `.env` file for auth to work):

| Variable | Purpose |
|----------|---------|
| `JWT_SECRET_KEY` | Only if you want to supply the HMAC secret yourself (overrides the auto file) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime (default 1440 = 24h) |
| `ALLOW_REGISTRATION` | `true` / `false` — disable public signup in prod if needed |
| `DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD` | Seeded demo account when the `users` table is empty |

**Demo login** (after first run): `demo@ahamlife.local` / `changeme123` (override via env above).

**Swagger UI:** open `/docs`, click **Authorize**, paste `Bearer <token>` or use the token value only depending on UI (FastAPI expects the raw JWT in the Bearer field).

---

## API Endpoints

**Auth (public):** `POST /api/auth/login`, `POST /api/auth/register`  
**Auth (Bearer JWT):** `GET /api/auth/me`  
**All other `/api/*` routes** require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Dashboard summary |
| GET/POST | `/api/family` | List / Add family members |
| DELETE | `/api/family/{id}` | Remove member |
| GET/POST | `/api/appointments` | List / Book appointments |
| PUT | `/api/appointments/{id}/notes` | Update doctor notes |
| PUT | `/api/appointments/{id}/complete` | Mark complete |
| GET | `/api/prescriptions` | List prescriptions |
| POST | `/api/prescriptions/scan` | Scan prescription image (demo OCR) |
| GET/POST | `/api/reminders` | List / Add reminders |
| PUT | `/api/reminders/{id}/dismiss` | Dismiss missed reminder |
| DELETE | `/api/reminders/{id}` | Delete reminder |
| GET | `/api/metrics/{member_id}` | Health metrics for member |

---

## Design System

Colors from the **AhamLife logo**:

- **Teal** `#2a9d8f` — Primary actions, nav active states
- **Gold** `#e9a825` — Alerts, scan actions, highlights
- **Cream** `#faf8f4` — Page background
- **Charcoal** `#1e2432` — Sidebar, headings

Typography: `Cormorant Garamond` (headings) + `DM Sans` (body)

---

## Production Recommendations

- Use **PostgreSQL** via `DATABASE_URL` and **Alembic** migrations (replace `create_all` in lifespan when you introduce migration history)
- Use **HTTPS**, narrow **`CORS_ORIGINS`**, and consider setting **`JWT_SECRET_KEY`** from your platform’s secret store (or rely on the auto-generated `data/.jwt_secret` on a trusted server)
- Integrate **Google Vision API** or **AWS Textract** for real prescription OCR
- Add **push notifications** for reminders (Firebase FCM)
- Deploy backend to **Render / Railway**, frontend to **Vercel / Netlify**
