// ─────────────────────────────────────────────────────────────────────────────
// SecureKYC — Liveness Detection Integration
// React Native / Expo  ↔  FastAPI Liveness Microservice
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import { View, TouchableOpacity, ActivityIndicator, Alert, Text, StyleSheet } from 'react-native';

// ─────────────────────────────────────────────────────
// CONFIG — change this to your machine's local IP when
// testing on a physical device / Android emulator.
// Use "http://10.0.2.2:8000" for Android emulator.
// Use "http://localhost:8000" for iOS simulator.
// Use your LAN IP (e.g. "http://192.168.1.42:8000") for a real phone.
// ─────────────────────────────────────────────────────
const LIVENESS_API_URL = 'http://10.13.95.12:8000/verify-liveness';

// ─────────────────────────────────────────────────────
// Type definitions
// ─────────────────────────────────────────────────────
interface LivenessSuccessResponse {
  status: 'success';
  is_live: boolean;
  attack_type: 'real_face' | 'paper_spoof' | 'screen_replay';
  confidence_score: number;
  inference_ms?: number;
}

interface LivenessErrorResponse {
  status: 'error';
  message: string;
}

type LivenessResponse = LivenessSuccessResponse | LivenessErrorResponse;

// ─────────────────────────────────────────────────────
// Core API function — call this from your screen
// ─────────────────────────────────────────────────────
/**
 * Sends a captured face image to the liveness backend.
 *
 * @param imageUri  - local URI returned by expo-camera / expo-image-picker
 * @param mimeType  - defaults to "image/jpeg"
 * @returns         - structured LivenessResponse
 */
export async function checkLiveness(
  imageUri: string,
  mimeType: string = 'image/jpeg',
): Promise<LivenessResponse> {
  const filename = imageUri.split('/').pop() ?? 'face.jpg';

  const formData = new FormData();
  // React Native's FormData accepts the { uri, name, type } shorthand
  formData.append('image', {
    uri: imageUri,
    name: filename,
    type: mimeType,
  } as unknown as Blob);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000); // 15-second timeout

  try {
    const response = await fetch(LIVENESS_API_URL, {
      method: 'POST',
      headers: {
        // Do NOT set Content-Type manually — fetch sets the multipart boundary
        Accept: 'application/json',
      },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Server error ${response.status}: ${errorBody}`);
    }

    const data: LivenessResponse = await response.json();
    return data;
  } catch (err: unknown) {
    clearTimeout(timeout);
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Liveness check timed out. Please try again.');
    }
    throw err;
  }
}

// ─────────────────────────────────────────────────────
// Example usage inside FaceVerificationScreen
// ─────────────────────────────────────────────────────
interface Props {
  capturedImageUri: string;       // URI from expo-camera capture
  onLivenessPass: () => void;     // navigate to next KYC step
  onLivenessFail: () => void;     // show retry / block screen
}

export function FaceLivenessChecker({ capturedImageUri, onLivenessPass, onLivenessFail }: Props) {
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    setLoading(true);
    try {
      const result = await checkLiveness(capturedImageUri);

      if (result.status === 'error') {
        Alert.alert('No Face Detected', result.message ?? 'Please retake the photo.');
        setLoading(false);
        return;
      }

      // ── SUCCESS BRANCH ──────────────────────────────
      if (result.is_live) {
        // ✅ Real face — allow KYC to continue
        Alert.alert(
          'Verification Passed ✅',
          `Confidence: ${(result.confidence_score * 100).toFixed(1)}%`,
          [{ text: 'Continue', onPress: onLivenessPass }],
        );
      } else {
        // ❌ Spoof detected — block the flow
        const spoofLabel =
          result.attack_type === 'paper_spoof'
            ? 'Printed photo detected'
            : 'Screen replay detected';

        Alert.alert(
          'Verification Failed ❌',
          `${spoofLabel}. Please use your real face.`,
          [{ text: 'Try Again', onPress: onLivenessFail }],
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      Alert.alert('Network Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleVerify}
        disabled={loading}
        accessibilityLabel="Verify liveness"
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Verify Liveness</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

// ─────────────────────────────────────────────────────
// Minimal styles (merge with your design system)
// ─────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  button: {
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});

// ─────────────────────────────────────────────────────
// Integration snippet for FaceVerificationScreen
// (shows how to wire capture + liveness check together)
// ─────────────────────────────────────────────────────

/*

import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef } from 'react';
import { checkLiveness } from './livenessApi';

export default function FaceVerificationScreen({ navigation }) {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();

  const handleCapture = async () => {
    if (!cameraRef.current) return;

    // 1. Take a photo
    const photo = await cameraRef.current.takePictureAsync({
      quality: 0.85,        // balance quality vs upload speed
      base64: false,
      skipProcessing: false,
    });

    // 2. Send to liveness backend
    const result = await checkLiveness(photo.uri, 'image/jpeg');

    // 3. Route based on verdict
    if (result.status === 'success' && result.is_live) {
      navigation.navigate('DocumentUpload');  // ✅ KYC continues
    } else {
      Alert.alert('Liveness failed', 'Please try again with your real face.');
    }
  };

  return (
    <CameraView ref={cameraRef} facing="front" style={{ flex: 1 }}>
      <TouchableOpacity onPress={handleCapture}>
        <Text>Capture</Text>
      </TouchableOpacity>
    </CameraView>
  );
}

*/
