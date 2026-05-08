import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  Animated,
  Alert
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import ProgressHeader from '../components/ProgressHeader';
import { useAuth } from '../context/AuthContext';
import { sendOtp, verifyOtp } from '../services/api';
import { OtpInputSection } from '../components/OtpInputSection';
import { FintechInput } from '../components/FintechInput';
import { FintechButton } from '../components/FintechButton';
import { TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';


type Props = {
  navigation: StackNavigationProp<any, any>;
};

const AadhaarVerificationScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  
  // Aadhaar State
  const [aadhaar, setAadhaar] = useState('');
  const [consent, setConsent] = useState(false);
  
  // OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const otpInputs = useRef<TextInput[]>([]);


  // Masked Phone Number
  const maskedPhone = user?.phoneNumber 
    ? `+91 ${user.phoneNumber.slice(0, 5)}XXXXX` 
    : '+91 XXXXXXXXXX';

  const handleAadhaarChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '').substring(0, 12);
    let formatted = '';
    for (let i = 0; i < cleaned.length; i++) {
      if (i > 0 && i % 4 === 0) formatted += ' ';
      formatted += cleaned[i];
    }
    setAadhaar(formatted);
    setError('');
  };

  useEffect(() => {
    let interval: any;
    if (otpSent && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, timer]);

  const handleSendOtp = async () => {
    if (!user?.phoneNumber) {
      Alert.alert('Error', 'Registered mobile number not found.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await sendOtp(user.phoneNumber);
      if (response.success) {
        setOtpSent(true);
        setTimer(30);
        setOtp(['', '', '', '', '', '']);
        Alert.alert('✔ OTP Sent', 'OTP sent to your registered mobile number');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP.');
      Alert.alert('Error', err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!user?.phoneNumber) return;
    const code = otp.join('');
    try {
      setLoading(true);
      setError('');
      const response = await verifyOtp(user.phoneNumber, code);
      if (response.success) {
        Alert.alert('Success', 'Aadhaar verification completed successfully!', [
          { text: 'Continue', onPress: () => navigation.navigate('DocumentUpload') }
        ]);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid OTP.');
      Alert.alert('Verification Failed', err.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (val: string, idx: number) => {
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
  };


  const isAadhaarValid = aadhaar.replace(/\s/g, '').length === 12;

  const Footer = !otpSent ? (
    <FintechButton 
      title={loading ? 'Sending...' : 'Get OTP'}
      onPress={handleSendOtp}
      disabled={!consent || !isAadhaarValid || loading}
      loading={loading}
      icon="mail-outline"
    />
  ) : null;

  return (
    <ScreenLayout 
      title={otpSent ? 'Verification' : 'Aadhaar'} 
      footer={Footer}
      onBack={otpSent ? () => setOtpSent(false) : undefined}
      showBack={otpSent}
      keyboardOffset={20}
    >
      <ProgressHeader currentStep={5} totalSteps={12} title="Aadhaar Verification" />
      
      <Animated.View style={{ opacity: fadeAnim }}>
        {!otpSent ? (
          <View style={styles.content}>
            <View style={styles.header}>
              <ThemedText variant="h1">Verify Aadhaar</ThemedText>
              <ThemedText variant="body" color={COLORS.textLight} style={styles.subtitle}>
                Identity verification via OTP sent to your registered number: <ThemedText weight="700" color={COLORS.primary}>{maskedPhone}</ThemedText>
              </ThemedText>
            </View>

            <View style={styles.formCard}>
              <FintechInput 
                label="Aadhaar Number"
                placeholder="1234 5678 9012"
                keyboardType="numeric"
                maxLength={14}
                value={aadhaar}
                onChangeText={handleAadhaarChange}
                icon="card-outline"
                error={error}
                autoFocus={true}
              />

              <TouchableOpacity 
                style={styles.consentRow} 
                onPress={() => setConsent(!consent)}
                activeOpacity={0.8}
                disabled={loading}
              >
                <View style={[styles.checkbox, consent && styles.checkboxActive]}>
                  {consent && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
                </View>
                <ThemedText variant="caption" weight="500" style={styles.consentText}>
                  I provide my consent to verify my Aadhaar details for KYC purposes.
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.otpSection}>
            <View style={styles.header}>
              <ThemedText variant="h1">Verify OTP</ThemedText>
              <ThemedText variant="body" color={COLORS.textLight} style={styles.subtitle}>
                Enter the 6-digit code sent to <ThemedText weight="700" color={COLORS.primary}>{maskedPhone}</ThemedText>
              </ThemedText>
            </View>
            
            <OtpInputSection
              otp={otp}
              otpInputs={otpInputs}
              loading={loading}
              timer={timer}
              handleOtpChange={handleOtpChange}
              handleVerify={handleVerifyOtp}
              handleSendOtp={handleSendOtp}
              setOtpSent={setOtpSent}
              t={(key) => {
                const map: any = {
                  'login.resendIn': 'Resend in',
                  'login.resendOtp': 'Resend OTP',
                  'login.verifyLogin': 'Verify & Continue',
                  'login.changeMobile': 'Change Aadhaar'
                };
                return map[key] || key;
              }}
            />
          </View>
        )}
      </Animated.View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: SPACING.md,
  },
  header: {
    marginBottom: SPACING.xl,
  },
  subtitle: {
    marginTop: SPACING.sm,
    lineHeight: 22,
  },
  formCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 24,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: SPACING.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.inputBorder,
    marginRight: 12,
    marginTop: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  checkboxActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  consentText: {
    flex: 1,
    color: COLORS.textLight,
    lineHeight: 20,
  },
  otpSection: {
    paddingTop: SPACING.md,
  },
});

export default AadhaarVerificationScreen;
