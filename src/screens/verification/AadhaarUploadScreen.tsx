import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, FadeInDown, Layout } from 'react-native-reanimated';
import { verifyAadhaar } from '../../services/api/aadhaarApi';

const { width } = Dimensions.get('window');

const AadhaarUploadScreen = ({ navigation }: any) => {
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  const handleCapture = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permission Denied', 'Camera access is required to capture Aadhaar.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedFile({
        uri: result.assets[0].uri,
        name: 'aadhaar_capture.jpg',
        type: 'image/jpeg',
      });
    }
  };

  const handleUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        const file = result.assets[0];
        setSelectedFile({
          uri: file.uri,
          name: file.name,
          type: file.mimeType || 'application/octet-stream',
          size: file.size,
        });
      }
    } catch (err) {
      console.error('File picker error:', err);
    }
  };

  const handleVerify = async () => {
    if (!selectedFile) {
      Alert.alert('Missing Document', 'Please upload or capture your Aadhaar card.');
      return;
    }

    if (aadhaarNumber.length !== 12) {
      Alert.alert('Invalid Aadhaar', 'Please enter a valid 12-digit Aadhaar number.');
      return;
    }

    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const result = await verifyAadhaar(selectedFile, aadhaarNumber);
      setVerificationResult(result);
      
      if (result.verified) {
        // Automatically move to OTP verification after a short delay
        setTimeout(() => {
          navigation.navigate('OTPVerification');
        }, 1500);
      } else {
        Alert.alert('Verification Failed', result.message || 'Aadhaar document could not be verified.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong during verification.');
    } finally {
      setIsVerifying(false);
    }
  };

  const renderVerificationStatus = () => {
    if (!verificationResult) return null;

    const isSuccess = verificationResult.verified;

    return (
      <Animated.View 
        entering={FadeInUp}
        style={[styles.resultCard, isSuccess ? styles.successCard : styles.errorCard]}
      >
        <View style={styles.resultHeader}>
          <Ionicons 
            name={isSuccess ? "checkmark-circle" : "close-circle"} 
            size={24} 
            color={isSuccess ? "#10B981" : "#EF4444"} 
          />
          <Text style={[styles.resultTitle, { color: isSuccess ? "#065F46" : "#991B1B" }]}>
            {isSuccess ? "Verification Successful" : "Verification Failed"}
          </Text>
        </View>
        <Text style={styles.resultMessage}>{verificationResult.message}</Text>
        {isSuccess && (
          <View style={styles.extractedInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name:</Text>
              <Text style={styles.infoValue}>{verificationResult.name}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Aadhaar:</Text>
              <Text style={styles.infoValue}>{verificationResult.masked_aadhaar}</Text>
            </View>
          </View>
        )}
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#F8FAFC', '#EFF6FF']}
        style={StyleSheet.absoluteFill}
      />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="chevron-back" size={24} color="#1E3A8A" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Aadhaar Verification</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Description */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.descriptionSection}>
            <Text style={styles.title}>Aadhaar Verification</Text>
            <Text style={styles.subtitle}>
              Upload or capture your Aadhaar card. We will use OCR to securely verify your details.
            </Text>
          </Animated.View>

          {/* Actions Section */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.actionsSection}>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.actionCard} onPress={handleCapture}>
                <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.iconCircle}>
                  <Ionicons name="camera" size={24} color="#FFF" />
                </LinearGradient>
                <Text style={styles.actionLabel}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionCard} onPress={handleUpload}>
                <LinearGradient colors={['#8B5CF6', '#7C3AED']} style={styles.iconCircle}>
                  <Ionicons name="document-attach" size={24} color="#FFF" />
                </LinearGradient>
                <Text style={styles.actionLabel}>Upload File</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Preview Section */}
          {selectedFile && (
            <Animated.View entering={FadeInUp} layout={Layout.springify()} style={styles.previewContainer}>
              <View style={styles.previewCard}>
                <View style={styles.previewHeader}>
                  <Text style={styles.previewTitle}>Document Preview</Text>
                  <TouchableOpacity onPress={() => setSelectedFile(null)}>
                    <Ionicons name="close-circle" size={20} color="#94A3B8" />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.previewBody}>
                  {selectedFile.type.includes('image') ? (
                    <Image source={{ uri: selectedFile.uri }} style={styles.previewImage} />
                  ) : (
                    <View style={styles.pdfPlaceholder}>
                      <MaterialCommunityIcons name="file-pdf-box" size={60} color="#EF4444" />
                      <Text style={styles.fileName}>{selectedFile.name}</Text>
                    </View>
                  )}
                </View>
              </View>
            </Animated.View>
          )}

          {/* Input Section */}
          <Animated.View entering={FadeInDown.delay(300)} style={styles.inputSection}>
            <View style={styles.inputLabelContainer}>
              <Text style={styles.inputLabel}>Aadhaar Number</Text>
              <Text style={styles.inputHelper}>12-digit UID</Text>
            </View>
            <View style={styles.inputWrapper}>
              <Ionicons name="id-card-outline" size={20} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="XXXX XXXX XXXX"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={12}
                value={aadhaarNumber}
                onChangeText={setAadhaarNumber}
              />
            </View>
          </Animated.View>

          {renderVerificationStatus()}

          {/* Verify Button */}
          <TouchableOpacity 
            style={[styles.verifyButton, (isVerifying || !selectedFile || aadhaarNumber.length !== 12) && styles.disabledButton]}
            onPress={handleVerify}
            disabled={isVerifying || !selectedFile || aadhaarNumber.length !== 12}
          >
            {isVerifying ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.verifyButtonText}>Verify Aadhaar</Text>
            )}
          </TouchableOpacity>

          <View style={styles.securityNote}>
            <Ionicons name="shield-checkmark" size={16} color="#64748B" />
            <Text style={styles.securityText}>AES-256 Encrypted & Secure</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#FFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  descriptionSection: {
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  actionsSection: {
    marginBottom: 24,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: (width - 50) / 2,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  previewContainer: {
    marginBottom: 24,
  },
  previewCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  previewBody: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  pdfPlaceholder: {
    alignItems: 'center',
  },
  fileName: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  inputSection: {
    marginBottom: 30,
  },
  inputLabelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  inputHelper: {
    fontSize: 12,
    color: '#94A3B8',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
    letterSpacing: 2,
  },
  verifyButton: {
    backgroundColor: '#1E3A8A',
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    marginBottom: 16,
  },
  disabledButton: {
    backgroundColor: '#94A3B8',
    shadowOpacity: 0,
    elevation: 0,
  },
  verifyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityText: {
    fontSize: 12,
    color: '#94A3B8',
    marginLeft: 6,
  },
  resultCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  successCard: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  errorCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  resultMessage: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  extractedInfo: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 12,
    padding: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 12,
    color: '#111827',
    fontWeight: '700',
  },
});

export default AadhaarUploadScreen;
