import axios from 'axios';
import api from '../api';

/**
 * Verifies Aadhaar document and number via the FastAPI backend.
 * @param file The captured image or uploaded document
 * @param aadhaarNumber The 12-digit Aadhaar number typed by user
 */
export const verifyAadhaar = async (file: any, aadhaarNumber: string) => {
  try {
    const formData = new FormData();
    
    // Add the Aadhaar document
    formData.append('file', {
      uri: file.uri,
      name: file.name || 'aadhaar_document.jpg',
      type: file.type || 'image/jpeg',
    } as any);

    // Add the typed Aadhaar number for comparison
    formData.append('aadhaar_number', aadhaarNumber);

    const response = await api.post('/verify-aadhaar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      // Increase timeout for AI processing (QR extraction + Verification)
      timeout: 30000, 
    });

    return response.data;
  } catch (error: any) {
    console.error('Aadhaar Verification API Error:', error.response?.data || error.message);
    throw error.response?.data || { message: 'Aadhaar verification failed. Please try again.' };
  }
};
