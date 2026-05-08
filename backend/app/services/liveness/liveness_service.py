import sys
import os
import time
import cv2
import numpy as np
from pathlib import Path
from typing import Any, Optional
from pydantic import BaseModel

# ---------------------------------------------------------------------------
# Path resolution
# ---------------------------------------------------------------------------
# The repo is at backend/liveness_service/Silent-Face-Anti-Spoofing
# We are currently in backend/app/services/liveness/liveness_service.py
# Go up 4 levels to get to the project root (securekyc)
CURRENT_FILE = Path(__file__).resolve()
PROJECT_ROOT = CURRENT_FILE.parent.parent.parent.parent.parent
REPO_DIR = PROJECT_ROOT / "backend" / "liveness_service" / "Silent-Face-Anti-Spoofing"
SRC_DIR = REPO_DIR / "src"
MODEL_DIR = REPO_DIR / "resources" / "anti_spoof_models"
MODEL_FILENAME = "2.7_80x80_MiniFASNetV2.pth"

print(f"--- [DEBUG: Liveness Path Check] ---")
print(f"Project Root: {PROJECT_ROOT}")
print(f"Repo Dir exists: {REPO_DIR.exists()} ({REPO_DIR})")
print(f"Src Dir exists: {SRC_DIR.exists()} ({SRC_DIR})")

# Add the repo root and src/ to sys.path
# This is required because the Silent-Face-Anti-Spoofing modules are not in the standard python path.
if str(REPO_DIR) not in sys.path:
    sys.path.insert(0, str(REPO_DIR))
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

try:
    # The type-checker cannot resolve these paths statically, so we silence it.
    # At runtime they resolve correctly because sys.path was updated above.
    from anti_spoof_predict import AntiSpoofPredict  # type: ignore
    from generate_patches import CropImage           # type: ignore
    _REPO_IMPORTS_OK = True
    print("[OK] Successfully imported Liveness modules.")
except ImportError as e:
    print(f"[ERROR] Failed to import Liveness modules: {e}")
    AntiSpoofPredict = None
    CropImage = None
    _REPO_IMPORTS_OK = False

# ---------------------------------------------------------------------------
# Label -> attack-type mapping
# ---------------------------------------------------------------------------
LABEL_MAP = {
    1: {"is_live": True,  "attack_type": "real_face"},
    0: {"is_live": False, "attack_type": "paper_spoof"},
    2: {"is_live": False, "attack_type": "screen_replay"},
}

# ---------------------------------------------------------------------------
# Global model state
# ---------------------------------------------------------------------------
_anti_spoof: Optional[Any] = None
_crop_image: Optional[Any] = None
_DEVICE_ID = -1  # -1 = CPU

class LivenessResult(BaseModel):
    status: str
    is_live: Optional[bool] = None
    attack_type: Optional[str] = None
    confidence_score: Optional[float] = None
    message: Optional[str] = None
    inference_ms: Optional[int] = None

def load_liveness_model() -> None:
    """Load AntiSpoofPredict and CropImage once at server startup."""
    global _anti_spoof, _crop_image

    if not _REPO_IMPORTS_OK:
        print("[ERROR] Skip model loading: Imports failed.")
        return

    model_path = MODEL_DIR / MODEL_FILENAME
    if not model_path.exists():
        print(f"[ERROR] Model weights not found at: {model_path}")
        return

    # Temporarily change cwd to REPO_DIR for internal loading
    original_cwd = os.getcwd()
    try:
        os.chdir(str(REPO_DIR))
        _anti_spoof = AntiSpoofPredict(_DEVICE_ID)
        _crop_image = CropImage()
    except Exception as e:
        print(f"[ERROR] Error during model initialization: {e}")
    finally:
        os.chdir(original_cwd)
    
    print("[OK] Liveness model loaded successfully.")

def run_liveness_inference(img_bytes: bytes) -> LivenessResult:
    global _anti_spoof, _crop_image
    
    if _anti_spoof is None or _crop_image is None:
        return LivenessResult(status="error", message="Liveness model or crop utility not loaded")

    # 1. Decode bytes to BGR
    arr = np.frombuffer(img_bytes, dtype=np.uint8)
    img_bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img_bgr is None:
        return LivenessResult(status="error", message="Failed to decode image")

    # 2. Run inference
    original_cwd = os.getcwd()
    os.chdir(str(REPO_DIR))

    try:
        image_bbox = _anti_spoof.get_bbox(img_bgr)
        if image_bbox is None or len(image_bbox) == 0:
            return LivenessResult(status="error", message="No face detected")

        model_test = [{
            "org_img": img_bgr, "bbox": image_bbox, "scale": 2.7,
            "out_w": 80, "out_h": 80, "crop": True,
        }]

        prediction = np.zeros((1, 3))
        elapsed = 0.0
        model_path_str = str(MODEL_DIR / MODEL_FILENAME)

        for param in model_test:
            t0 = time.time()
            img_crop = _crop_image.crop(**param)
            result = _anti_spoof.predict(img_crop, model_path_str)
            prediction += result
            elapsed += time.time() - t0

    except Exception as e:
        print(f"[ERROR] Inference error: {e}")
        return LivenessResult(status="error", message=str(e))
    finally:
        os.chdir(original_cwd)

    # 3. Parse prediction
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
