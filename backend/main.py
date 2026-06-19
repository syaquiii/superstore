from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from services.data_processor import load_data
from routers import discount


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting server... Loading Superstore dataset...")
    load_data()
    yield
    print("Shutting down server...")


app = FastAPI(
    title="Superstore Discount Analytics API",
    description="Backend API for Superstore discount & profit analysis dashboard",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register router
app.include_router(discount.router)


@app.get("/")
def read_root():
    return {"message": "Superstore Analytics API is running. Data loaded."}


@app.get("/health")
def health_check():
    return {"status": "ok", "api": "online"}
