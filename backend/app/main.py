import os
from pathlib import Path

from fastapi import FastAPI
from app.db.database import Base
from app.db.database import engine

from fastapi.middleware.cors import CORSMiddleware

from app.api.preparation import router as preparation_router
from app.api.expense import router as expense_router
from app.api.ai import router as ai_router
from app.api.trip import router as trip_router
from app.api.schedule import router as schedule_router

DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]


def load_local_env():
    env_path = Path(__file__).resolve().parents[2] / ".env"

    if not env_path.exists():
        return

    for line in env_path.read_text(encoding="utf-8").splitlines():
        env_line = line.strip()

        if (
            not env_line or
            env_line.startswith("#") or
            "=" not in env_line
        ):
            continue

        key, value = env_line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


def get_cors_origins():
    origins = os.getenv("BACKEND_CORS_ORIGINS")

    if not origins:
        return DEFAULT_CORS_ORIGINS

    return [
        origin.strip()
        for origin in origins.split(",")
        if origin.strip()
    ]


load_local_env()

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(trip_router)
app.include_router(schedule_router)
app.include_router(preparation_router)
app.include_router(expense_router)
app.include_router(ai_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to AI Group Planner!"
    }
