"""
Industrial Insight Hub — FastAPI backend entry point.

Start:
    cd industrial-insight-hub
    python -m backend.seed          # first time only
    uvicorn backend.main:app --reload --port 8000

OpenAPI docs:  http://localhost:8000/docs
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database import create_db_and_tables
from backend.seed import seed
from backend.routes import machines, alerts, documents, dashboard, chat

app = FastAPI(
    title="Industrial Insight Hub API",
    version="1.0.0",
    description="Real-time industrial operations monitoring — machines, alerts, knowledge base, and AI chat.",
)

# ---------------------------------------------------------------------------
# CORS — allow the Vite dev server and any local origin
# ---------------------------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite default
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Startup: create tables + seed if empty
# ---------------------------------------------------------------------------

@app.on_event("startup")
def on_startup():
    create_db_and_tables()
    seed()


# ---------------------------------------------------------------------------
# Mount routers
# ---------------------------------------------------------------------------

app.include_router(machines.router)
app.include_router(alerts.router)
app.include_router(documents.router)
app.include_router(dashboard.router)
app.include_router(chat.router)


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------

@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok", "service": "Industrial Insight Hub API"}
