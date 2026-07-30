import os
from contextlib import asynccontextmanager
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db.database import init_db
from api.routes import router as api_router
from auth.routes import router as auth_router

load_dotenv()
if os.getenv("LLM_API_KEY") and os.getenv("LLM_PROVIDER"):
    print(f"[GridBuddy] LLM enabled: {os.getenv('LLM_PROVIDER')}")
else:
    print("[GridBuddy] LLM not configured — using rule-based chat. Set LLM_PROVIDER and LLM_API_KEY in backend/.env")


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="QuantumGrid AI API",
    description="Quantum AI-Based Electricity Demand Forecasting and Smart Energy Optimization System",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(api_router, prefix="/api")


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "QuantumGrid AI API"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
