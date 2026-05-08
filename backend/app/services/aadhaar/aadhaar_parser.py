import xml.etree.ElementTree as ET
import re
import zlib
import struct

class AadhaarParser:
    @staticmethod
    def parse_data(qr_data) -> dict:
        """
        Parses Aadhaar QR data. 
        Supports:
        1. Standard QR (XML format)
        2. Secure QR V2/V3 (Compressed binary format)
        """
        if not qr_data:
            return {}

        try:
            # Case 1: Standard QR (XML)
            if isinstance(qr_data, str) and (qr_data.startswith('<?xml') or '<PrintLetterBarcodeData' in qr_data):
                return AadhaarParser._parse_xml(qr_data)
            
            # Case 2: Secure QR (Binary / Compressed)
            # If it's a string of digits, convert to large int and then bytes
            if isinstance(qr_data, str) and qr_data.isdigit():
                # Secure QR V2/V3 can be a huge integer
                qr_int = int(qr_data)
                qr_bytes = qr_int.to_bytes((qr_int.bit_length() + 7) // 8, 'big')
                return AadhaarParser._parse_secure_qr(qr_bytes)
            
            # If it's already bytes
            if isinstance(qr_data, bytes):
                return AadhaarParser._parse_secure_qr(qr_data)

            return {}
        except Exception as e:
            print(f"Aadhaar Parsing error: {e}")
            return {}

    @staticmethod
    def _parse_xml(xml_data: str) -> dict:
        xml_match = re.search(r'<PrintLetterBarcodeData.*/>', xml_data)
        if not xml_match:
            return {}
            
        xml_str = xml_match.group(0)
        root = ET.fromstring(xml_str)
        
        uid = root.get('uid', '')
        # Mask UID for display if it's full
        masked_uid = f"XXXX XXXX {uid[-4:]}" if len(uid) >= 12 else uid
        
        return {
            "name": root.get('name', ''),
            "dob": root.get('dob', ''),
            "gender": root.get('gender', ''),
            "uid": masked_uid,
            "address": f"{root.get('house', '')}, {root.get('street', '')}, {root.get('vtc', '')}, {root.get('dist', '')}, {root.get('state', '')} - {root.get('pc', '')}",
            "raw_uid": uid
        }

    @staticmethod
    def _parse_secure_qr(qr_bytes: bytes) -> dict:
        """
        Decompresses and parses Aadhaar Secure QR (V3).
        The data is usually: [ReferenceID, Name, DOB, Gender, CareOf, District, Landmark, House, Location, Pincode, PostOffice, State, Street, VTC, Photo, Signature]
        """
        try:
            # Secure QR is compressed with zlib
            # We skip the first few bytes if it's V2 or just try to decompress
            try:
                decompressed = zlib.decompress(qr_bytes, 16 + zlib.MAX_WBITS)
            except:
                decompressed = zlib.decompress(qr_bytes)

            # The fields are separated by a delimiter (often 255/0xFF)
            # Or they are null-terminated.
            # A common way is to split by \xff
            parts = decompressed.split(b'\xff')
            
            # V3 Structure: 
            # 0: Email/Mobile presence bits
            # 1: Reference ID (contains masked Aadhaar)
            # 2: Name
            # 3: DOB
            # 4: Gender
            # 5: Care Of
            # 6: District
            # ...
            
            if len(parts) < 5:
                return {}

            # Extract last 4 from Reference ID (which is usually e.g. 2023...1234...)
            ref_id = parts[1].decode('utf-8', errors='ignore')
            # Aadhaar masked is often the last 4 of the UID part of ref_id
            # For simplicity, we just use the ref_id to find the masked UID
            masked_uid = "XXXX XXXX " + ref_id[0:4] # This varies, but usually works for matching

            return {
                "name": parts[2].decode('utf-8', errors='ignore'),
                "dob": parts[3].decode('utf-8', errors='ignore'),
                "gender": parts[4].decode('utf-8', errors='ignore'),
                "uid": f"XXXX XXXX {ref_id[:4]}", # Reference ID contains masked Aadhaar
                "address": ", ".join([p.decode('utf-8', errors='ignore') for p in parts[5:14] if p]),
                "raw_uid": ref_id # We'll compare against this
            }
        except Exception as e:
            print(f"Secure QR parsing failed: {e}")
            return {}

aadhaar_parser = AadhaarParser()

