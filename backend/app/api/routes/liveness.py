from fastapi import APIRouter, File, UploadFile, HTTPException
from app.services.liveness.liveness_service import run_liveness_inference, LivenessResult
import time

router = APIRouter()

@router.post("/verify-liveness", response_model=LivenessResult, tags=["Liveness Detection"])
async def verify_liveness_endpoint(image: UploadFile = File(...)):
    """
    Receives an image and returns a liveness verdict.
    Merged from the liveness microservice.
    """
    try:
        raw_bytes = await image.read()
        if len(raw_bytes) == 0:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")

        verdict = run_liveness_inference(raw_bytes)
        return verdict
        
    except Exception as e:
        print(f"[Liveness Error] {e}")
        raise HTTPException(status_code=500, detail=f"Liveness verification failed: {str(e)}")
