from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.api.routes import aadhaar, auth, liveness
from app.core.config import settings
from app.services.liveness.liveness_service import load_liveness_model

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load AI models on startup
    print("[START] Starting SecureKYC Unified Backend...")
    load_liveness_model()
    yield
    print("[STOP] Shutting down...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routes
app.include_router(auth.router, tags=["Authentication"])
app.include_router(aadhaar.router, tags=["Aadhaar Verification"])
app.include_router(liveness.router, tags=["Liveness Detection"])

@app.get("/")
async def root():
    return {"message": "SecureKYC Unified API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
