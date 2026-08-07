from fastapi import FastAPI

from app.api.trip import router as trip_router

app = FastAPI()

app.include_router(trip_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to AI Group Planner!"
    }