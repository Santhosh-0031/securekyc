from fastapi import APIRouter, HTTPException, Body
from twilio.rest import Client
from app.core.config import settings
from pydantic import BaseModel
import random
import time
import re

router = APIRouter()

# In-memory store for OTPs
# Structure: { phoneNumber: { otp: string, expires: float } }
otp_store = {}

# Twilio Client
twilio_client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)

class OTPRequest(BaseModel):
    phoneNumber: str

class VerifyRequest(BaseModel):
    phoneNumber: str
    otp: str

@router.post("/send-otp")
async def send_otp(request: OTPRequest):
    """
    Sends a 6-digit OTP via Twilio.
    """
    phoneNumber = request.phoneNumber
    
    if not phoneNumber:
        raise HTTPException(status_code=400, detail="Phone number is required")

    # Basic format check (+91 followed by 10 digits)
    if not re.match(r"^\+91\d{10}$", phoneNumber):
        raise HTTPException(status_code=400, detail="Invalid phone number format. Use +91XXXXXXXXXX")

    try:
        # Generate 6-digit OTP
        otp = str(random.randint(100000, 999999))
        
        # Expiry time (5 minutes from now)
        expires = time.time() + 5 * 60

        # Store in memory
        otp_store[phoneNumber] = {"otp": otp, "expires": expires}

        print(f"[Twilio] Sending OTP {otp} to {phoneNumber}")

        # Send SMS via Twilio
        twilio_client.messages.create(
            body=f"Your SecureKYC Verification Code is: {otp}. Valid for 5 minutes.",
            from_=settings.TWILIO_PHONE_NUMBER,
            to=phoneNumber
        )

        return {"success": True, "message": "OTP sent successfully"}
    except Exception as e:
        print(f"[Twilio Error] {e}")
        raise HTTPException(status_code=500, detail=f"Failed to send SMS: {str(e)}")

@router.post("/verify-otp")
async def verify_otp(request: VerifyRequest):
    """
    Verifies the OTP provided by the user.
    """
    phoneNumber = request.phoneNumber
    otp = request.otp

    if not phoneNumber or not otp:
        raise HTTPException(status_code=400, detail="Phone number and OTP are required")

    stored_data = otp_store.get(phoneNumber)

    if not stored_data:
        raise HTTPException(status_code=400, detail="No OTP found for this number. Please request a new one.")

    # Check if expired
    if time.time() > stored_data["expires"]:
        del otp_store[phoneNumber]
        raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one.")

    # Validate OTP
    if stored_data["otp"] == otp:
        # Success! Remove from store
        del otp_store[phoneNumber]
        print(f"[Auth] Successful verification for {phoneNumber}")
        return {"success": True, "message": "OTP verified successfully"}
    else:
        raise HTTPException(status_code=400, detail="Invalid OTP")
