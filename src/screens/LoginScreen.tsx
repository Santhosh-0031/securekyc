import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  Animated,
  Alert,
  TouchableOpacity,
  TextInput
} from 'react-native';

import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import { useAuth } from '../context/AuthContext';
import { sendOtp, verifyOtp } from '../services/api';
import { OtpInputSection } from '../components/OtpInputSection';
import { FintechInput } from '../components/FintechInput';
import { FintechButton } from '../components/FintechButton';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const LoginScreen = ({ navigation }: Props) => {
  const { t, language, setLanguage } = useLanguage();
  const { login } = useAuth();
  
  const [mobile, setMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const otpInputs = useRef<TextInput[]>([]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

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
    const cleanedMobile = mobile.replace(/\D/g, '');
    if (cleanedMobile.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await sendOtp(cleanedMobile);
      if (response.success) {
        setOtpSent(true);
        setTimer(30);
        setOtp(['', '', '', '', '', '']);
        Alert.alert('Success', 'OTP sent to your mobile number.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
      Alert.alert('Error', err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length !== 6) return;

    try {
      setLoading(true);
      setError('');
      const response = await verifyOtp(mobile, code);
      if (response.success) {
        login({ uid: 'twilio-user-' + mobile, phoneNumber: mobile });
      }
    } catch (err: any) {
      setError(err.message || 'Invalid OTP. Please check and try again.');
      Alert.alert('Verification Failed', err.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  const toggleLanguage = () => {
    const langs: ('en' | 'ta' | 'hi')[] = ['en', 'ta', 'hi'];
    const nextIndex = (langs.indexOf(language) + 1) % langs.length;
    setLanguage(langs[nextIndex]);
  };

  const handleOtpChange = (val: string, idx: number) => {
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
  };


  const HeaderRight = (
    <TouchableOpacity onPress={toggleLanguage} style={styles.langButton}>
      <ThemedText variant="caption" weight="700" color={COLORS.primary}>{language.toUpperCase()}</ThemedText>
    </TouchableOpacity>
  );

  return (
    <ScreenLayout 
      title={otpSent ? t('login.verification') : t('login.welcomeBack')} 
      showBack={otpSent} 
      onBack={() => setOtpSent(false)}
      headerRight={HeaderRight}
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.headerSection}>
          <View style={styles.iconContainer}>
            <Ionicons name="phone-portrait-outline" size={32} color={COLORS.primary} />
          </View>
          <ThemedText variant="h1" align="center" style={styles.title}>
            {otpSent ? t('login.verification') : t('login.welcomeBack')}
          </ThemedText>
          <ThemedText variant="body" align="center" color={COLORS.textLight} style={styles.subtitle}>
            {otpSent 
              ? `${t('login.enterOtp')} +91 ${mobile}` 
              : t('login.enterMobile')}
          </ThemedText>
        </View>

        {!otpSent ? (
          <View style={styles.formContainer}>
            <FintechInput 
              label={t('login.mobileLabel')}
              placeholder="98765 43210"
              keyboardType="phone-pad"
              maxLength={10}
              value={mobile}
              onChangeText={setMobile}
              icon="call-outline"
              error={error}
              autoFocus={true}
            />

            <FintechButton 
              title={loading ? 'Sending...' : t('login.sendOtp')}
              onPress={handleSendOtp}
              disabled={mobile.replace(/\D/g, '').length !== 10 || loading}
              loading={loading}
              icon="arrow-forward"
              style={{ marginTop: SPACING.md }}
            />
          </View>
        ) : (
          <View style={styles.otpSection}>
            <OtpInputSection
              otp={otp}
              otpInputs={otpInputs}
              loading={loading}
              timer={timer}
              handleOtpChange={handleOtpChange}
              handleVerify={handleVerify}
              handleSendOtp={handleSendOtp}
              setOtpSent={setOtpSent}
              t={t}
            />
          </View>
        )}
      </Animated.View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: SPACING.lg,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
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
  title: {
    marginBottom: SPACING.sm,
  },
  subtitle: {
    paddingHorizontal: SPACING.xl,
    lineHeight: 22,
  },
  formContainer: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 24,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  otpSection: {
    paddingTop: SPACING.md,
  },
  langButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  }
});

export default LoginScreen;
