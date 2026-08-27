from fastapi import FastAPI
from app.db.database import Base
from app.db.database import engine

from fastapi.middleware.cors import CORSMiddleware

from app.api.preparation import router as preparation_router
from app.api.trip import router as trip_router
from app.api.schedule import router as schedule_router

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(trip_router)
app.include_router(schedule_router)
app.include_router(preparation_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to AI Group Planner!"
    }
