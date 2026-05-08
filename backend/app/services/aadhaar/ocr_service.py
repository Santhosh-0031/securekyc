import re
import cv2
import numpy as np
import os

# We import PaddleOCR inside the class to avoid crashing if libs aren't ready yet
class AadhaarOCRService:
    _instance = None
    _ocr = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(AadhaarOCRService, cls).__new__(cls)
        return cls._instance

    def _get_ocr(self):
        if self._ocr is None:
            from paddleocr import PaddleOCR
            print("[START] Initializing PaddleOCR...")
            self._ocr = PaddleOCR(use_angle_cls=True, lang='en', show_log=False)
        return self._ocr

    def extract_info(self, image_path: str) -> dict:
        """
        Extracts Aadhaar number, name, and DOB from an image using OCR.
        """
        try:
            ocr = self._get_ocr()
            result = ocr.ocr(image_path, cls=True)
            
            if not result or not result[0]:
                return {}

            full_text = ""
            lines = []
            for res in result:
                if not res: continue
                for line in res:
                    text = line[1][0]
                    lines.append(text)
                    full_text += " " + text

            # 1. Extract Aadhaar Number (12 digits, often with spaces)
            # Pattern: 4 digits, space (optional), 4 digits, space (optional), 4 digits
            # Also handle cases where OCR might see dots or other chars
            normalized_text = re.sub(r'[^0-9\s]', '', full_text)
            aadhaar_pattern = r'\b\d{4}\s?\d{4}\s?\d{4}\b'
            aadhaar_match = re.findall(aadhaar_pattern, normalized_text)
            
            aadhaar_number = ""
            if aadhaar_match:
                aadhaar_number = "".join(filter(str.isdigit, aadhaar_match[0]))
            else:
                # Try finding any 12 digit sequence
                long_digit_match = re.search(r'\d{12}', normalized_text.replace(" ", ""))
                if long_digit_match:
                    aadhaar_number = long_digit_match.group(0)

            # 2. Extract Name
            name = self._heuristic_extract_name(lines)
            
            # 3. Extract DOB
            dob_pattern = r'(\d{2}/\d{2}/\d{4})'
            dob_match = re.search(dob_pattern, full_text)
            dob = dob_match.group(1) if dob_match else ""

            # 4. Advanced: Check if "Government of India" or "Unique Identification Authority" exists
            has_uidai_marker = any(k in full_text.lower() for k in ["government of india", "unique identification", "uidai", "aadhaar"])

            # 5. Face Detection Check
            has_face = self._detect_face(image_path)

            return {
                "aadhaar_number": aadhaar_number,
                "name": name,
                "dob": dob,
                "has_marker": has_uidai_marker,
                "has_face": has_face,
                "full_text": full_text.strip()
            }
        except Exception as e:
            print(f"OCR Error: {e}")
            return {}

    def _detect_face(self, image_path: str) -> bool:
        try:
            # Load the Haar Cascade for face detection
            face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
            
            img = cv2.imread(image_path)
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Detect faces
            faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
            
            return len(faces) > 0
        except Exception as e:
            print(f"Face detection error: {e}")
            return False

    def _heuristic_extract_name(self, lines: list) -> str:
        # Heuristic: find a line that looks like a name
        keywords = ["india", "government", "dob", "year", "birth", "male", "female", "aadhaar", "address", "phone", "vid", "help"]
        for line in lines:
            line_clean = line.strip()
            if len(line_clean) < 3: continue
            
            line_lower = line_clean.lower()
            if any(k in line_lower for k in keywords):
                continue
            
            # Name usually doesn't have many digits
            if sum(c.isdigit() for c in line_clean) > 2:
                continue

            # Check if it's mostly uppercase or title case
            if re.match(r'^[A-Z\s\.]+$', line_clean) or re.match(r'^([A-Z][a-z]+\s?)+$', line_clean):
                # Avoid single words like "GENDER"
                if " " in line_clean:
                    return line_clean
        return ""

ocr_service = AadhaarOCRService()
