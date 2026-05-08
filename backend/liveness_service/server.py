# SecureKYC -- Liveness Detection Microservice
# =============================================
# FastAPI service wrapping the Silent-Face-Anti-Spoofing model.
# Repository: https://github.com/minivision-ai/Silent-Face-Anti-Spoofing
#
# Run:
#   uvicorn server:app --host 0.0.0.0 --port 8000 --reload
#
# Label mapping:
#   1 -> REAL face       (is_live = True)
#   0 -> Printed photo   (is_live = False, attack_type = "paper_spoof")
#   2 -> Digital screen  (is_live = False, attack_type = "screen_replay")

import sys
import os
import logging
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Optional

import cv2
import numpy as np
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ---------------------------------------------------------------------------
# Logging setup
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s",
)
logger = logging.getLogger("liveness_service")

# ---------------------------------------------------------------------------
# Path resolution -- Silent-Face-Anti-Spoofing sits next to this file
# ---------------------------------------------------------------------------
BASE_DIR       = Path(__file__).parent.resolve()
REPO_DIR       = BASE_DIR / "Silent-Face-Anti-Spoofing"
SRC_DIR        = REPO_DIR / "src"
MODEL_DIR      = REPO_DIR / "resources" / "anti_spoof_models"
MODEL_FILENAME = "2.7_80x80_MiniFASNetV2.pth"

# Add the repo root and src/ to sys.path at module level so the static
# type-checker also sees these paths (suppressed below with type: ignore).
for _p in (str(REPO_DIR), str(SRC_DIR)):
    if _p not in sys.path:
        sys.path.insert(0, _p)

# ---------------------------------------------------------------------------
# Import repo modules -- these live in Silent-Face-Anti-Spoofing/src/
# The type-checker cannot resolve these paths statically, so we silence it.
# At runtime they resolve correctly because sys.path was updated above.
# ---------------------------------------------------------------------------
try:
    from anti_spoof_predict import AntiSpoofPredict  # type: ignore[import]  # pyrefly: ignore
    from generate_patches import CropImage            # type: ignore[import]  # pyrefly: ignore
    _REPO_IMPORTS_OK = True
except ImportError:
    AntiSpoofPredict = None  # type: ignore[assignment,misc]
    CropImage = None         # type: ignore[assignment,misc]
    # Will be raised properly inside _load_model() with a clear message
    _REPO_IMPORTS_OK = False

# ---------------------------------------------------------------------------
# Label -> attack-type mapping
# ---------------------------------------------------------------------------
LABEL_MAP: dict[int, dict[str, Any]] = {
    1: {"is_live": True,  "attack_type": "real_face"},
    0: {"is_live": False, "attack_type": "paper_spoof"},
    2: {"is_live": False, "attack_type": "screen_replay"},
}

ALLOWED_CONTENT_TYPES = {
    "image/jpeg", "image/jpg", "image/png", "image/webp", "image/bmp"
}

# ---------------------------------------------------------------------------
# Global model state (loaded ONCE at startup, reused for every request)
# ---------------------------------------------------------------------------
_anti_spoof: Optional[Any] = None
_crop_image: Optional[Any] = None
_DEVICE_ID = -1  # -1 = CPU


# ---------------------------------------------------------------------------
# Model loader
# ---------------------------------------------------------------------------
def _load_model() -> None:
    """Load AntiSpoofPredict and CropImage once at server startup."""
    global _anti_spoof, _crop_image

    if not _REPO_IMPORTS_OK:
        raise ImportError(
            "Cannot import 'anti_spoof_predict' / 'generate_patches'. "
            "Make sure you cloned the repo into: "
            "liveness_service/Silent-Face-Anti-Spoofing/"
        )

    model_path = MODEL_DIR / MODEL_FILENAME
    if not model_path.exists():
        raise FileNotFoundError(
            f"Model weights not found at: {model_path}\n"
            "Download 2.7_80x80_MiniFASNetV2.pth from the GitHub releases "
            "and place it in resources/anti_spoof_models/"
        )

    logger.info("Loading model from: %s", model_path)

    # The repo uses hardcoded relative paths (./resources/detection_model/...)
    # inside anti_spoof_predict.py, so we temporarily change cwd to REPO_DIR.
    original_cwd = os.getcwd()
    try:
        os.chdir(str(REPO_DIR))
        _anti_spoof = AntiSpoofPredict(_DEVICE_ID)  # type: ignore[arg-type]
        _crop_image = CropImage()                    # type: ignore[call-arg]
    finally:
        os.chdir(original_cwd)

    logger.info("Liveness model loaded successfully (CPU mode).")


# ---------------------------------------------------------------------------
# Lifespan -- model is loaded once on startup, nothing special on shutdown
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):  # noqa: ARG001
    """FastAPI lifespan: load model on startup."""
    logger.info("Starting SecureKYC Liveness Service...")
    _load_model()
    yield
    logger.info("Liveness Service shutting down.")


# ---------------------------------------------------------------------------
# FastAPI application
# ---------------------------------------------------------------------------
app = FastAPI(
    title="SecureKYC Liveness Detection API",
    description=(
        "Production-grade face anti-spoofing microservice using "
        "Silent-Face-Anti-Spoofing (MiniFASNetV2). "
        "Returns is_live=true for real faces, false for spoofs."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS -- open to all origins for mobile development.
# Restrict allow_origins to your domain in production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Response schema
# ---------------------------------------------------------------------------
class LivenessResult(BaseModel):
    status: str
    is_live: Optional[bool] = None
    attack_type: Optional[str] = None
    confidence_score: Optional[float] = None
    message: Optional[str] = None
    inference_ms: Optional[int] = None


# ---------------------------------------------------------------------------
# Helper: raw bytes -> OpenCV BGR ndarray
# ---------------------------------------------------------------------------
def _bytes_to_bgr(data: bytes) -> np.ndarray:
    arr = np.frombuffer(data, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode the uploaded bytes as an image.")
    return img


# ---------------------------------------------------------------------------
# Helper: run anti-spoof inference on a decoded image
# ---------------------------------------------------------------------------
def _run_inference(img_bgr: np.ndarray) -> LivenessResult:
    """
    Detect face, crop patch, run MiniFASNetV2 inference, return verdict.
    Mirrors the prediction loop from the original test.py in the repo.
    """
    global _anti_spoof, _crop_image

    # Change cwd so repo-internal relative paths resolve correctly
    original_cwd = os.getcwd()
    os.chdir(str(REPO_DIR))

    try:
        # Guard: model must be loaded before we get here (enforced by lifespan)
        assert _anti_spoof is not None, "AntiSpoofPredict not loaded"
        assert _crop_image is not None, "CropImage not loaded"

        # Step 1 -- detect face bounding box
        image_bbox = _anti_spoof.get_bbox(img_bgr)
        if image_bbox is None or len(image_bbox) == 0:
            return LivenessResult(status="error", message="No face detected")

        # Step 2 -- run inference (scale=2.7 matches the 80x80 MiniFASNetV2 model)
        model_test = [
            {
                "org_img": img_bgr,
                "bbox": image_bbox,
                "scale": 2.7,
                "out_w": 80,
                "out_h": 80,
                "crop": True,
            }
        ]

        prediction = np.zeros((1, 3))
        elapsed = 0.0
        model_path_str = str(MODEL_DIR / MODEL_FILENAME)

        for param in model_test:
            t0 = time.time()
            img_crop = _crop_image.crop(**param)
            result = _anti_spoof.predict(img_crop, model_path_str)
            prediction += result
            elapsed += time.time() - t0

    finally:
        os.chdir(original_cwd)

    # Step 3 -- parse prediction
    label = int(np.argmax(prediction))
    confidence = float(prediction[0][label])
    mapping = LABEL_MAP.get(label, {"is_live": False, "attack_type": "unknown"})

    return LivenessResult(
        status="success",
        is_live=bool(mapping["is_live"]),
        attack_type=str(mapping["attack_type"]),
        confidence_score=round(confidence, 4),
        inference_ms=int(elapsed * 1000),
    )


# ---------------------------------------------------------------------------
# POST /verify-liveness
# ---------------------------------------------------------------------------
@app.post("/verify-liveness", response_model=LivenessResult, tags=["Liveness"])
async def verify_liveness(image: UploadFile = File(...)) -> LivenessResult:
    """
    Upload a face image to receive a liveness verdict.

    Returns is_live=true if a real face is detected.
    Returns is_live=false if a spoof (printed photo or screen replay) is detected.
    """

    # 1. Validate content type
    content_type = (image.content_type or "").lower()
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=415,
            detail=(
                f"Unsupported file type: '{content_type}'. "
                f"Allowed: {', '.join(sorted(ALLOWED_CONTENT_TYPES))}"
            ),
        )

    # 2. Read bytes
    try:
        raw_bytes = await image.read()
    except Exception as exc:
        raise HTTPException(
            status_code=400, detail=f"Failed to read uploaded file: {exc}"
        ) from exc

    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # 3. Decode to OpenCV array
    try:
        img_bgr = _bytes_to_bgr(raw_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    # 4. Run inference
    t0 = time.time()
    try:
        verdict = _run_inference(img_bgr)
    except Exception as exc:
        logger.exception("Inference error")
        raise HTTPException(
            status_code=500, detail=f"Inference failed: {exc}"
        ) from exc

    logger.info(
        "[verify-liveness] attack_type=%s is_live=%s confidence=%s total_ms=%d",
        verdict.attack_type,
        verdict.is_live,
        verdict.confidence_score,
        int((time.time() - t0) * 1000),
    )

    return verdict


# ---------------------------------------------------------------------------
# GET /health
# ---------------------------------------------------------------------------
@app.get("/health", tags=["Health"])
async def health() -> dict:
    """Health check endpoint for uptime monitors and load balancers."""
    model_ready = _anti_spoof is not None and _crop_image is not None
    return {
        "status": "ok" if model_ready else "degraded",
        "model_ready": model_ready,
        "service": "liveness_detection",
        "version": "1.0.0",
    }


# ---------------------------------------------------------------------------
# GET /
# ---------------------------------------------------------------------------
@app.get("/", tags=["Root"])
async def root() -> dict:
    """Root endpoint -- points to docs and health check."""
    return {
        "service": "SecureKYC Liveness Detection",
        "docs": "/docs",
        "health": "/health",
    }
