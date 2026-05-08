from cryptography.fernet import Fernet
import base64
from app.core.config import settings

class AESService:
    def __init__(self):
        # Fernet requires a 32-byte url-safe base64-encoded key
        key = settings.AES_SECRET_KEY
        if len(key) < 32:
            key = key.ljust(32, '0')
        self.key = base64.urlsafe_b64encode(key[:32].encode())
        self.cipher_suite = Fernet(self.key)

    def encrypt(self, data: str) -> str:
        """
        Encrypts plaintext string using AES-256 (Fernet).
        """
        if not data:
            return ""
        return self.cipher_suite.encrypt(data.encode()).decode()

    def decrypt(self, encrypted_data: str) -> str:
        """
        Decrypts AES-256 encrypted string.
        """
        if not encrypted_data:
            return ""
        return self.cipher_suite.decrypt(encrypted_data.encode()).decode()

aes_service = AESService()
