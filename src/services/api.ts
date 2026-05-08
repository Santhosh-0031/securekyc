import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Set this to true to use mock responses if the backend is unreachable
const USE_MOCK_AS_FALLBACK = false;

// Dynamically get the host IP address for development
const getBaseUrl = () => {
  // Real machine IP for physical devices on the same network
  const MACHINE_IP = '10.13.95.12'; 

  if (__DEV__) {
    // If you are using Android Emulator, 10.0.2.2 works. 
    // If you are using a physical device, you MUST use the MACHINE_IP.
    // We'll default to MACHINE_IP as it works for both in most cases if the backend is on 0.0.0.0
    return `http://${MACHINE_IP}:8000`;
  }
  return `http://${MACHINE_IP}:8000`;
};

const BASE_URL = getBaseUrl(); 
const LIVENESS_URL = BASE_URL; // Everything now runs on port 8000
console.log('API Base URL:', BASE_URL);

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 5000, 
  headers: {
    'Content-Type': 'application/json',
  },
});

export const sendOtp = async (phoneNumber: string) => {
  try {
    const response = await api.post('/send-otp', { phoneNumber: `+91${phoneNumber}` });
    return response.data;
  } catch (error: any) {
    console.warn('API Error, checking fallback:', error.message);
    if (USE_MOCK_AS_FALLBACK) {
      console.log('[Mock Mode] Simulating OTP send for:', phoneNumber);
      return { success: true, message: 'OTP sent successfully (MOCK)' };
    }
    throw error.response?.data || { message: 'Network error' };
  }
};

export const verifyOtp = async (phoneNumber: string, otp: string) => {
  try {
    const response = await api.post('/verify-otp', { phoneNumber: `+91${phoneNumber}`, otp });
    return response.data;
  } catch (error: any) {
    if (USE_MOCK_AS_FALLBACK) {
      console.log('[Mock Mode] Simulating OTP verification');
      return { success: true, message: 'OTP verified successfully (MOCK)' };
    }
    throw error.response?.data || { message: 'Network error' };
  }
};

export const verifyLiveness = async (imageUri: string) => {
  try {
    const formData = new FormData();
    // @ts-ignore
    formData.append('image', {
      uri: imageUri,
      name: 'liveness.jpg',
      type: 'image/jpeg',
    });

    const response = await axios.post(`${LIVENESS_URL}/verify-liveness`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 10000,
    });
    return response.data;
  } catch (error: any) {
    console.error('LIVENESS API ERROR DETAILS:', error.message);
    if (USE_MOCK_AS_FALLBACK) {
      return { status: 'success', is_live: true, confidence_score: 0.99 };
    }
    throw error.response?.data || { message: 'Liveness check failed: ' + error.message };
  }
};

export default api;
