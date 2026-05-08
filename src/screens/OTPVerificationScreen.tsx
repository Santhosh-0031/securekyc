import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Dimensions
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import ProgressHeader from '../components/ProgressHeader';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import { FintechButton } from '../components/FintechButton';

const { width } = Dimensions.get('window');

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const OTPVerificationScreen = ({ navigation }: Props) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const inputs = useRef<TextInput[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (timer > 0) setTimer(timer - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleOtpChange = (text: string, index: number) => {
    // Handle Autofill / Paste (6 digits)
    if (text.length === 6) {
      const otpArray = text.split('').slice(0, 6);
      setOtp(otpArray);
      inputs.current[5]?.focus();
      return;
    }

    // Handle single digit
    const newOtp = [...otp];
    newOtp[index] = text.slice(-1);
    setOtp(newOtp);

    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const Footer = (
    <FintechButton 
      title="Verify & Continue"
      onPress={() => navigation.navigate('DocumentUpload')}
      disabled={otp.some(d => !d)}
      icon="shield-checkmark"
    />
  );

  return (
    <ScreenLayout 
      title="Aadhaar OTP" 
      footer={Footer}
    >
      <ProgressHeader currentStep={6} totalSteps={12} title="Aadhaar OTP" />
      
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="mail-open-outline" size={32} color={COLORS.primary} />
        </View>
        <ThemedText variant="h1">Verify OTP</ThemedText>
        <ThemedText variant="body" color={COLORS.textLight} align="center" style={styles.subtitle}>
          Enter the 6-digit code sent to your mobile number linked with Aadhaar.
        </ThemedText>
      </View>

      <View style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <View key={index} style={[styles.otpBox, digit !== '' && styles.otpBoxActive]}>
            <TextInput
              ref={(ref) => { inputs.current[index] = ref as TextInput; }}
              style={styles.otpInput}
              keyboardType="numeric"
              maxLength={index === 0 ? 6 : 1}
              value={digit}
              onChangeText={(text) => handleOtpChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              importantForAutofill="yes"
            />
          </View>
        ))}
      </View>

      <View style={styles.resendSection}>
        {timer > 0 ? (
          <View style={styles.timerRow}>
            <Ionicons name="time-outline" size={16} color={COLORS.textLight} />
            <ThemedText variant="caption" weight="600"> Resend in 00:{timer < 10 ? `0${timer}` : timer}</ThemedText>
          </View>
        ) : (
          <TouchableOpacity onPress={() => setTimer(30)} style={styles.resendBtn}>
            <ThemedText variant="caption" weight="700" color={COLORS.primary}>Resend OTP</ThemedText>
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.securityInfo}>
        <Ionicons name="lock-closed" size={14} color={COLORS.success} />
        <ThemedText variant="caption" weight="600" color={COLORS.textLight} style={{ marginLeft: 6 }}>
          Secure 256-bit encrypted verification
        </ThemedText>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
    marginTop: SPACING.md,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subtitle: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    lineHeight: 22,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xxl,
  },
  otpBox: {
    width: (width - SPACING.lg * 2 - 60) / 6,
    height: 60,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.inputBorder,
    borderRadius: 16,
    ...SHADOWS.soft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBoxActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '05',
  },
  otpInput: {
    width: '100%',
    height: '100%',
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  resendSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resendBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 12,
  },
});

export default OTPVerificationScreen;
