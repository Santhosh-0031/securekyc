import React, { useRef, useState } from 'react';
import { 
  View, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Dimensions, 
  Pressable,
  Keyboard
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, BORDER_RADIUS, SPACING, SHADOWS } from '../theme';
import { ThemedText } from './ThemedText';

const { width } = Dimensions.get('window');

interface OtpInputSectionProps {
  otp: string[];
  otpInputs: React.MutableRefObject<TextInput[]>; // Kept for compatibility but not used in the new logic
  loading: boolean;
  timer: number;
  handleOtpChange: (value: string, index: number) => void;
  handleVerify: () => void;
  handleSendOtp: () => void;
  setOtpSent: (val: boolean) => void;
  t: (key: string) => string;
}

/**
 * Optimized OtpInputSection
 * Uses a single hidden TextInput for robust auto-fill support on both iOS and Android.
 */
export const OtpInputSection = ({
  otp,
  loading,
  timer,
  handleOtpChange,
  handleVerify,
  handleSendOtp,
  setOtpSent,
  t,
}: OtpInputSectionProps) => {
  const hiddenInputRef = useRef<TextInput>(null);
  const fullOtp = otp.join('');

  const focusInput = () => {
    hiddenInputRef.current?.focus();
  };

  const onTextChange = (text: string) => {
    // Only allow numbers
    const cleanText = text.replace(/[^0-9]/g, '').substring(0, 6);
    
    // Distribute text to the otp array
    const otpArray = cleanText.split('');
    while (otpArray.length < 6) {
      otpArray.push('');
    }
    
    // Update each digit via handleOtpChange (or just call setOtp directly if we refactored the parent)
    // For compatibility with the current handleOtpChange signature:
    otpArray.forEach((digit, idx) => {
      if (digit !== otp[idx]) {
        handleOtpChange(digit, idx);
      }
    });

    // If full OTP is entered, automatically trigger a minor haptic or visual cue (simulated here)
    if (cleanText.length === 6) {
      Keyboard.dismiss();
    }
  };

  return (
    <View style={styles.container}>
      {/* Hidden input for robust autofill */}
      <TextInput
        ref={hiddenInputRef}
        style={styles.hiddenInput}
        value={fullOtp}
        onChangeText={onTextChange}
        maxLength={6}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        importantForAutofill="yes"
        caretHidden={true}
        autoFocus={true}
        editable={!loading}
      />

      <Pressable style={styles.otpContainer} onPress={focusInput}>
        {[0, 1, 2, 3, 4, 5].map((index) => {
          const digit = otp[index] || '';
          const isFocused = fullOtp.length === index;
          
          return (
            <View 
              key={index} 
              style={[
                styles.otpBox, 
                digit !== '' && styles.otpBoxFilled,
                isFocused && styles.otpBoxFocused,
                loading && styles.otpBoxDisabled
              ]}
            >
              <ThemedText 
                variant="h2" 
                style={[
                  styles.digitText,
                  isFocused && styles.digitTextFocused
                ]}
              >
                {digit}
              </ThemedText>
              {isFocused && !loading && <View style={styles.cursor} />}
            </View>
          );
        })}
      </Pressable>

      <View style={styles.timerContainer}>
        {timer > 0 ? (
          <View style={styles.timerRow}>
            <ThemedText variant="caption" color={COLORS.textLight}>
              {t('login.resendIn')} 
            </ThemedText>
            <ThemedText variant="caption" weight="700" color={COLORS.primary}>
              {` 00:${timer < 10 ? '0' + timer : timer}`}
            </ThemedText>
          </View>
        ) : (
          <TouchableOpacity onPress={handleSendOtp} disabled={loading} style={styles.resendBtn}>
            <ThemedText variant="body" color={COLORS.primary} weight="700">
              {t('login.resendOtp')}
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity 
        style={[styles.button, (fullOtp.length !== 6 || loading) && styles.buttonDisabled]}
        onPress={handleVerify}
        disabled={fullOtp.length !== 6 || loading}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={fullOtp.length === 6 ? GRADIENTS.primary : ['#CBD5E1', '#94A3B8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientButton}
        >
          <ThemedText variant="h3" color={COLORS.white} style={styles.buttonText}>
            {loading ? 'Verifying...' : t('login.verifyLogin')}
          </ThemedText>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.changeMobileButton}
        onPress={() => setOtpSent(false)}
        disabled={loading}
      >
        <ThemedText variant="caption" weight="700" color={COLORS.textLight}>
          {t('login.changeMobile')}
        </ThemedText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: SPACING.xl,
    paddingHorizontal: 2,
  },
  otpBox: {
    width: (width - SPACING.lg * 2 - 60) / 6,
    height: 60,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.inputBorder,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.soft,
  },
  otpBoxFilled: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '05',
    ...SHADOWS.medium,
  },
  otpBoxFocused: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    ...SHADOWS.medium,
  },
  otpBoxDisabled: {
    opacity: 0.6,
    backgroundColor: COLORS.background,
  },
  digitText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  digitTextFocused: {
    color: COLORS.primary,
  },
  cursor: {
    position: 'absolute',
    width: 2,
    height: 24,
    backgroundColor: COLORS.primary,
  },
  timerContainer: {
    marginBottom: SPACING.xxl,
    alignItems: 'center',
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resendBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  button: {
    width: '100%',
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  gradientButton: {
    flexDirection: 'row',
    paddingVertical: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
  },
  changeMobileButton: {
    marginTop: SPACING.xl,
    padding: SPACING.sm,
  },
});
