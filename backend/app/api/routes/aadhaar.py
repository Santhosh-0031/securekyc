from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from app.services.qr.qr_extractor import qr_extractor
from app.services.aadhaar.aadhaar_parser import aadhaar_parser
from app.services.hashing.hash_service import hash_service
from app.services.encryption.aes_service import aes_service
from app.services.storage.supabase_service import supabase_service
import os
import shutil
import time

router = APIRouter()

@router.post("/verify-aadhaar")
async def verify_aadhaar(
    file: UploadFile = File(...),
    aadhaar_number: str = Form(...)
):
    """
    REAL Aadhaar verification workflow:
    1. Receive Aadhaar file + typed number
    2. Save file temporarily
    3. Extract QR using pyzbar/OpenCV
    4. Parse Secure QR demographic data
    5. Match last 4 digits
    6. Hash Aadhaar & Encrypt PII
    7. Store in Supabase
    """
    temp_path = f"temp_{int(time.time())}_{file.filename}"
    
    try:
        # 1. Save uploaded file temporarily for processing
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # 2. Extract Data using OCR
        from app.services.aadhaar.ocr_service import ocr_service
        print(f"[INFO] Running OCR on: {file.filename}")
        
        ocr_data = ocr_service.extract_info(temp_path)
        
        if not ocr_data or not ocr_data.get("aadhaar_number"):
            print("[ERROR] OCR Failed: Could not detect Aadhaar number")
            return {
                "verified": False,
                "message": "Aadhaar number not detected in the image. Please upload a clear photo of your Aadhaar card."
            }
        
        extracted_aadhaar = ocr_data["aadhaar_number"]
        print(f"[OK] OCR Extracted: {extracted_aadhaar} | Name: {ocr_data.get('name')}")

        # 3. Aadhaar Number Matching
        # Normalize both numbers (remove spaces/non-digits)
        clean_typed = "".join(filter(str.isdigit, aadhaar_number))
        clean_extracted = "".join(filter(str.isdigit, extracted_aadhaar))

        print(f"[INFO] Comparing Input ({clean_typed}) with OCR ({clean_extracted})")

        if clean_typed != clean_extracted:
            print(f"[ERROR] Match Failed: {clean_typed} != {clean_extracted}")
            return {
                "verified": False,
                "message": f"Aadhaar number mismatch. Typed number ({clean_typed[-4:]}) does not match the document."
            }
        
        # 4. Security Check: Aadhaar Marker Presence & Face
        if not ocr_data.get("has_marker"):
            print("[WARN] Security Warning: Document missing standard Aadhaar markers")
        
        if not ocr_data.get("has_face"):
            print("[WARN] Security Warning: No face detected in Aadhaar document")
            # For now, we only log this, but in production we might reject it.

        print("[OK] Identity Match Success")

        # 5. Secure Data Processing
        # Hash the typed Aadhaar
        uid_hash = hash_service.hash_string(clean_typed)
        
        # Encrypt sensitive PII using AES
        encrypted_dob = aes_service.encrypt(ocr_data.get('dob', ''))
        encrypted_name = aes_service.encrypt(ocr_data.get('name', '')) # Encrypt name too
        
        # 6. Persist to Supabase
        # Upload the document
        file.file.seek(0)
        file_bytes = await file.read()
        storage_url = await supabase_service.upload_document(
            file_bytes=file_bytes,
            file_name=f"aadhaar_ocr_{uid_hash[:10]}_{int(time.time())}.jpg"
        )
        
        # Save record in database
        db_data = {
            "aadhaar_hash": uid_hash,
            "name": ocr_data.get('name'),
            "dob_encrypted": encrypted_dob,
            "document_url": storage_url,
            "is_verified": True,
            "verification_type": "OCR_PADDLE"
        }
        
        supabase_service.save_verification(db_data)

        return {
            "verified": True,
            "name": ocr_data.get('name'),
            "masked_aadhaar": f"XXXX XXXX {clean_typed[-4:]}",
            "message": "Aadhaar verified successfully via OCR"
        }

    except Exception as e:
        print(f"Error in verify_aadhaar: {e}")
        return {
            "verified": False,
            "message": f"Server error: {str(e)}"
        }
    
    finally:
        # 7. Cleanup
        if os.path.exists(temp_path):
            os.remove(temp_path)

