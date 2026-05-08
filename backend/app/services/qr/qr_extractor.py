import cv2
import numpy as np
from PIL import Image
import os
import io

class QRExtractor:
    @staticmethod
    def extract_qr_data(image_source) -> str:
        """
        Extracts and decodes QR code data from an image.
        Tries pyzbar first (better for high-density), then OpenCV as fallback.
        """
        try:
            # 1. Load image
            if isinstance(image_source, str):
                # It's a file path
                cv_img = cv2.imread(image_source)
                pil_img = Image.open(image_source)
            else:
                # It's bytes
                nparr = np.frombuffer(image_source, np.uint8)
                cv_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                pil_img = Image.open(io.BytesIO(image_source))

            if cv_img is None:
                return ""

            # 2. Try pyzbar first (much more reliable for Aadhaar QR)
            # Wrap in try-except to handle missing libzbar DLLs on Windows
            decoded_objects = []
            try:
                from pyzbar.pyzbar import decode
                decoded_objects = decode(pil_img)
                if not decoded_objects:
                    gray_pil = pil_img.convert('L')
                    decoded_objects = decode(gray_pil)
            except Exception as zbar_err:
                print(f"⚠️ pyzbar not available (likely missing DLLs): {zbar_err}")
                print("Proceeding with OpenCV fallback...")

            if decoded_objects:
                # Aadhaar Secure QR data can be binary
                # For XML it's usually utf-8
                try:
                    return decoded_objects[0].data.decode('utf-8')
                except UnicodeDecodeError:
                    # If it's binary (Secure QR), return raw bytes
                    return decoded_objects[0].data

            # 3. Fallback: Use OpenCV's QRCodeDetector
            detector = cv2.QRCodeDetector()
            data, bbox, _ = detector.detectAndDecode(cv_img)
            
            if not data:
                # Try with grayscale and thresholding for better detection
                gray = cv2.cvtColor(cv_img, cv2.COLOR_BGR2GRAY)
                _, thresh = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY)
                data, _, _ = detector.detectAndDecode(thresh)

            return data if data else ""
            
        except Exception as e:
            print(f"QR Extraction error: {e}")
            return ""

qr_extractor = QRExtractor()

