import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  ActivityIndicator,
  Dimensions,
  Animated,
  Alert
} from 'react-native';
import { WebView } from 'react-native-webview';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import { verifyLiveness } from '../services/api';
import { cacheDirectory, writeAsStringAsync, EncodingType } from 'expo-file-system/legacy';
import { FintechButton } from '../components/FintechButton';

const { width } = Dimensions.get('window');

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const FaceVerificationScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const [isFaceDetected, setIsFaceDetected] = useState(false);
  const [faceStatus, setFaceStatus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const scanAnim = useRef(new Animated.Value(0)).current;
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    if (!isSuccess && !isProcessing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, {
            toValue: 1,
            duration: 2500,
            useNativeDriver: true,
          }),
          Animated.timing(scanAnim, {
            toValue: 0,
            duration: 2500,
            useNativeDriver: true,
          })
        ])
      ).start();
    }
  }, [isSuccess, isProcessing]);

  const onMessage = async (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'FACE_DETECTED') {
        setIsFaceDetected(data.detected);
        setFaceStatus(data.status || "");
      } else if (data.type === 'CAPTURE_RESULT') {
        processLiveness(data.image);
      } else if (data.type === 'ERROR') {
        console.error('WebView Error:', data.message);
      }
    } catch (e) {
      console.error('Failed to parse WebView message:', e);
    }
  };

  const processLiveness = async (base64Image: string) => {
    try {
      setIsProcessing(true);
      const fileUri = `${cacheDirectory}liveness_capture.jpg`;
      await writeAsStringAsync(fileUri, base64Image.split(',')[1], {
        encoding: EncodingType?.Base64 || 'base64' as any,
      });

      const result = await verifyLiveness(fileUri);
      
      if (result.is_live) {
        setIsSuccess(true);
        setTimeout(() => {
          navigation.navigate('FingerprintVerification');
        }, 1500);
      } else {
        setIsProcessing(false);
        Alert.alert(
          "Verification Failed", 
          result.attack_type === "screen_replay" 
            ? "Digital spoof detected. Please use your real face." 
            : "Liveness check failed. Please try again."
        );
      }
    } catch (error: any) {
      setIsProcessing(false);
      Alert.alert(
        "Error", 
        error.message || "Liveness check failed. Please ensure you are in a well-lit area."
      );
    }
  };

  const handleCapture = () => {
    if (!isFaceDetected) {
      Alert.alert("No Face Detected", "Please look directly at the camera.");
      return;
    }
    webViewRef.current?.injectJavaScript('captureFrame(); true;');
  };

  const translateY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 0.7],
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { width: 100vw; height: 100vh; overflow: hidden; background: #000; }
        #video { position: fixed; inset: 0; width: 100vw; height: 100vh; object-fit: cover; transform: scaleX(-1); }
      </style>
      <script src="https://cdn.jsdelivr.net/npm/@mediapipe/face_detection"></script>
      <script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils"></script>
    </head>
    <body>
      <video id="video" autoplay playsinline></video>
      <script>
        const videoElement = document.getElementById('video');
        let lastDetected = false;
        let lastStatus = "";

        function sendToRN(type, data) {
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type, ...data }));
          }
        }

        async function setupFaceDetection() {
          const faceDetection = new FaceDetection({
            locateFile: (file) => 'https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/' + file
          });

          faceDetection.setOptions({ model: 'short', minDetectionConfidence: 0.5 });
          faceDetection.onResults((results) => {
            let isValidFace = false;
            let status = "ALIGINING";
            if (results.detections.length > 0) {
              const detection = results.detections[0];
              const box = detection.boundingBox;
              if (box.width > 0.85) status = "Too close!";
              else if (box.width < 0.25) status = "Move closer";
              else if (box.xCenter < 0.3 || box.xCenter > 0.7) status = "Center your face";
              else { status = "Perfect! Hold still"; isValidFace = true; }
            }
            if (isValidFace !== lastDetected || status !== lastStatus) {
              lastDetected = isValidFace; lastStatus = status;
              sendToRN('FACE_DETECTED', { detected: isValidFace, status: status });
            }
          });

          const camera = new Camera(videoElement, {
            onFrame: async () => { await faceDetection.send({ image: videoElement }); },
            width: 1280, height: 720
          });
          camera.start();
        }

        window.captureFrame = function() {
          const canvas = document.createElement('canvas');
          canvas.width = videoElement.videoWidth;
          canvas.height = videoElement.videoHeight;
          const ctx = canvas.getContext('2d');
          ctx.translate(canvas.width, 0); ctx.scale(-1, 1);
          ctx.drawImage(videoElement, 0, 0);
          sendToRN('CAPTURE_RESULT', { image: canvas.toDataURL('image/jpeg', 0.8) });
        };

        setupFaceDetection();
      </script>
    </body>
    </html>
  `;

  const Footer = !isSuccess ? (
    <FintechButton 
      title={isFaceDetected ? t('face.verifyNow') : "Detecting Face..."}
      onPress={handleCapture}
      disabled={isProcessing || !isFaceDetected}
      loading={isProcessing}
      icon="scan-outline"
    />
  ) : undefined;

  return (
    <ScreenLayout 
      title={t('face.title')} 
      showBack={true} 
      footer={Footer}
      style={{ backgroundColor: COLORS.white }}
    >
      <View style={styles.header}>
        <ThemedText variant="h1" align="center">Face Verification</ThemedText>
        <ThemedText variant="body" color={COLORS.textLight} align="center" style={styles.faceStatus}>
          {faceStatus || "Position your face within the frame"}
        </ThemedText>
      </View>

      <View style={styles.cameraContainer}>
        <View style={[
          styles.cameraFrame,
          isFaceDetected ? styles.frameActive : styles.frameInactive
        ]}>
          {isSuccess ? (
            <View style={styles.successOverlay}>
              <View style={styles.successIconBg}>
                <Ionicons name="checkmark" size={60} color={COLORS.white} />
              </View>
              <ThemedText variant="h2" align="center" style={{ marginTop: 20 }}>{t('face.verified')}</ThemedText>
            </View>
          ) : (
            <View style={styles.cameraWrapper}>
              <WebView
                ref={webViewRef}
                originWhitelist={['*']}
                source={{ html: htmlContent, baseUrl: 'https://localhost' }}
                style={styles.webview}
                onMessage={onMessage}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                allowsInlineMediaPlayback={true}
                mediaPlaybackRequiresUserAction={false}
              />

              <View style={styles.overlay} pointerEvents="none">
                <View style={[styles.guideFrame, isFaceDetected && { borderColor: COLORS.success }]} />
                {!isSuccess && (
                  <Animated.View style={[styles.scanLine, { transform: [{ translateY }] }]}>
                    <LinearGradient
                      colors={['transparent', isFaceDetected ? COLORS.success : COLORS.primary, 'transparent']}
                      style={styles.scanLineGradient}
                    />
                  </Animated.View>
                )}
              </View>
            </View>
          )}
        </View>

        {!isSuccess && (
          <View style={[styles.infoBox, isFaceDetected && styles.infoBoxActive]}>
            <Ionicons 
              name={isFaceDetected ? "checkmark-circle" : "information-circle-outline"} 
              size={20} 
              color={isFaceDetected ? COLORS.success : COLORS.primary} 
            />
            <ThemedText variant="caption" weight="600" style={styles.infoText}>
              {isFaceDetected ? "Face alignment perfect" : "Keep your face inside the circle"}
            </ThemedText>
          </View>
        )}
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.xl,
  },
  faceStatus: {
    marginTop: SPACING.xs,
  },
  cameraContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraFrame: {
    width: width * 0.75,
    height: width * 0.75,
    borderRadius: (width * 0.75) / 2,
    overflow: 'hidden',
    borderWidth: 4,
    backgroundColor: COLORS.background,
    ...SHADOWS.strong,
  },
  frameActive: { borderColor: COLORS.success },
  frameInactive: { borderColor: COLORS.border },
  cameraWrapper: { flex: 1, position: 'relative' },
  webview: { flex: 1, backgroundColor: 'transparent' },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  guideFrame: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    borderStyle: 'dashed',
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 40,
    zIndex: 10,
  },
  scanLineGradient: { flex: 1 },
  successOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  successIconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 30,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoBoxActive: {
    backgroundColor: COLORS.success + '10',
    borderColor: COLORS.success + '20',
  },
  infoText: {
    marginLeft: 8,
  },
});

export default FaceVerificationScreen;
