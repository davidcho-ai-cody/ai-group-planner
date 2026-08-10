from fastapi import FastAPI
from app.db.database import Base
from app.db.database import engine

Base.metadata.create_all(bind=engine)

from app.api.trip import router as trip_router

app = FastAPI()

app.include_router(trip_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to AI Group Planner!"
    }