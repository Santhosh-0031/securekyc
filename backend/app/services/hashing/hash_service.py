import hashlib

class HashService:
    @staticmethod
    def hash_string(data: str) -> str:
        """
        Generates a SHA-256 hash of the input string.
        Used for secure Aadhaar number storage.
        """
        if not data:
            return ""
        return hashlib.sha256(data.encode()).hexdigest()

hash_service = HashService()
