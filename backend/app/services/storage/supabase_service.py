from supabase import create_client, Client
from app.core.config import settings

class SupabaseService:
    def __init__(self):
        self.supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
        self.bucket_name = "kyc-documents"

    async def upload_document(self, file_bytes: bytes, file_name: str) -> str:
        """
        Uploads an Aadhaar document to Supabase Storage and returns the public URL.
        """
        try:
            # Upload file
            self.supabase.storage.from_(self.bucket_name).upload(
                path=file_name,
                file=file_bytes,
                file_options={"content-type": "image/jpeg"}
            )
            
            # Get public URL
            response = self.supabase.storage.from_(self.bucket_name).get_public_url(file_name)
            return response.public_url if hasattr(response, 'public_url') else str(response)
        except Exception as e:
            print(f"Supabase Upload error: {e}")
            # If upload fails, we might still want to return something or raise
            return ""

    def save_verification(self, data: dict):
        """
        Saves the verification record to the 'verifications' table.
        """
        try:
            response = self.supabase.table("verifications").insert(data).execute()
            return response.data
        except Exception as e:
            print(f"Supabase Database error: {e}")
            return None

    def get_file_bytes(self, bucket: str, path: str):
        """
        Downloads a file from Supabase Storage.
        """
        try:
            return self.supabase.storage.from_(bucket).download(path)
        except Exception as e:
            print(f"Supabase Download error: {e}")
            return None

supabase_service = SupabaseService()
