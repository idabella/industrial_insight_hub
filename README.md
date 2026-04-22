# Industrial Insight Hub (IKB)

> Real-time IIoT monitoring platform — machines, alerts, knowledge base, and AI-powered diagnostics.

---

## Project Structure

```
industrial-insight-hub/
├── frontend/                  ← React + TanStack Router + Tailwind SPA
│   ├── src/
│   │   ├── routes/            ← File-based pages (Dashboard, Machines, Alerts, Chat, KB, Settings)
│   │   ├── components/        ← AppShell, StatusBadge, shadcn/ui
│   │   ├── lib/
│   │   │   ├── api.ts         ← Typed API client (fetches from backend)
│   │   │   ├── mock-data.ts   ← Original mock data (kept as reference)
│   │   │   └── utils.ts
│   │   ├── hooks/
│   │   └── styles.css
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── .env                   ← VITE_API_URL=http://localhost:8000
│
├── backend/                   ← Python FastAPI REST API + AI Chat
│   ├── main.py                ← App entry point, CORS, startup
│   ├── database.py            ← SQLite engine + session factory
│   ├── models.py              ← SQLModel table definitions
│   ├── seed.py                ← Seeds the DB on first run
│   ├── routes/
│   │   ├── machines.py        ← CRUD + simulated live sensor readings
│   │   ├── alerts.py          ← Acknowledge / resolve / note actions
│   │   ├── documents.py       ← Knowledge base search
│   │   ├── dashboard.py       ← KPIs, vibration chart, insights, activity
│   │   └── chat.py            ← Gemini AI chat with machine context
│   ├── requirements.txt
│   └── .env                   ← GEMINI_API_KEY (copy from .env.example)
│
├── package.json               ← Monorepo root with convenience scripts
├── .gitignore
└── README.md
```

---

## Quick Start

### 1 — Install dependencies

```bash
# Frontend
cd frontend
npm install
cd ..

# Backend
pip install -r backend/requirements.txt
```

### 2 — Configure environment

```bash
# Frontend (already done — points to localhost:8000)
# frontend/.env is pre-configured for local development

# Backend AI chat (optional)
copy backend\.env.example backend\.env
# Then edit backend/.env and add your GEMINI_API_KEY
```

### 3 — Run

**Option A — run each in a separate terminal:**

```bash
# Terminal 1 — Backend
uvicorn backend.main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend && npm run dev
```

**Option B — from the root (Windows):**

```bash
npm run backend    # starts FastAPI on :8000
npm run frontend   # starts Vite on :5173
```

### 4 — Open the app

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Interactive API docs | http://localhost:8000/docs |

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/machines` | List all machines (`?status=` `?type=`) |
| GET | `/api/machines/{id}` | Single machine detail |
| POST | `/api/machines` | Add a machine |
| PATCH | `/api/machines/{id}` | Update machine |
| DELETE | `/api/machines/{id}` | Delete machine |
| GET | `/api/alerts` | List alerts (`?status=` `?severity=` `?machine=`) |
| POST | `/api/alerts/{id}/acknowledge` | Acknowledge an alert |
| POST | `/api/alerts/{id}/resolve` | Resolve an alert |
| POST | `/api/alerts/{id}/note` | Add technician note |
| GET | `/api/documents` | Search knowledge base (`?q=` `?category=`) |
| GET | `/api/documents/{id}` | Single document |
| GET | `/api/dashboard/kpis` | KPI summary card data |
| GET | `/api/dashboard/vibration` | Vibration time-series (`?machine_id=`) |
| GET | `/api/dashboard/insights` | AI insight cards |
| GET | `/api/dashboard/activity` | Recent activity feed |
| POST | `/api/chat` | AI chat with machine context |

---

## Tech Stack

### Frontend
- **React 19** + **TypeScript**
- **TanStack Router** (file-based routing)
- **TanStack Query** (server state)
- **Tailwind CSS v4** + **shadcn/ui** components
- **Recharts** (sensor charts)
- **Framer Motion** (animations)

### Backend
- **FastAPI** (REST API, auto OpenAPI docs)
- **SQLModel** (ORM — SQLAlchemy + Pydantic)
- **SQLite** (`backend/ikb.db` — zero-setup, swap for Postgres in prod)
- **Google Gemini** (`gemini-2.0-flash`) for AI Chat
- **Uvicorn** (ASGI server)

---

## AI Chat

The `/api/chat` endpoint uses **Google Gemini** to answer questions about machine health, incidents, and recommendations. It automatically:

- Injects the selected machine's live sensor data as context
- Searches the knowledge base for relevant documents
- Cites documents in the response

Without a `GEMINI_API_KEY`, the endpoint returns a friendly stub message and the rest of the app works normally.

---

## Database

SQLite database at `backend/ikb.db`. Auto-created and seeded on first backend startup with 6 machines, 3 alerts, 6 knowledge base documents, 3 AI insights, and 13 vibration data points.

To reset and re-seed:
```bash
del backend\ikb.db
uvicorn backend.main:app --reload --port 8000
```

---

## Development Notes

- **Live sensor simulation** — every `GET /api/machines` response adds ±3% random noise to sensor values (temp, vibration, RPM, pressure) to simulate real-time telemetry.
- **Frontend API client** — `frontend/src/lib/api.ts` provides fully-typed wrappers for every endpoint. Import `api` from `@/lib/api` instead of `@/lib/mock-data`.
- **CORS** — the backend allows `localhost:5173` and `localhost:3000` out of the box.
