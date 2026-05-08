import React, { useState, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Alert
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ProgressHeader from '../components/ProgressHeader';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import { FintechButton } from '../components/FintechButton';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const FingerprintVerificationScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);

  useEffect(() => {
    (async () => {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setIsBiometricSupported(compatible);
    })();
  }, []);

  const handleBiometricAuth = async () => {
    try {
      const biometricAuth = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify your identity to complete KYC',
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: false,
      });

      if (biometricAuth.success) {
        navigation.navigate('MPIN');
      } else {
        Alert.alert(
          'Authentication Status', 
          'Biometric verification was not completed. Proceed anyway?',
          [
            { text: 'Retry', style: 'cancel' },
            { text: 'Proceed', onPress: () => navigation.navigate('MPIN') }
          ]
        );
      }
    } catch (error) {
      navigation.navigate('MPIN');
    }
  };

  const Footer = (
    <View style={{ width: '100%' }}>
      <FintechButton 
        title="Scan Biometrics"
        onPress={handleBiometricAuth}
        icon="finger-print-outline"
      />
      {!isBiometricSupported && (
        <ThemedText variant="caption" color={COLORS.error} align="center" style={{ marginTop: SPACING.md }}>
          Biometric hardware not detected. You can proceed with passcode.
        </ThemedText>
      )}
    </View>
  );

  return (
    <ScreenLayout 
      title="Biometric" 
      footer={Footer}
    >
      <ProgressHeader currentStep={10} totalSteps={12} title="Biometric Security" />
      
      <View style={styles.header}>
        <ThemedText variant="h1" align="center">Biometric Security</ThemedText>
        <ThemedText variant="body" color={COLORS.textLight} align="center" style={styles.subtitle}>
          Authenticate using your device scanner for final security clearance.
        </ThemedText>
      </View>

      <View style={styles.centerContent}>
        <TouchableOpacity 
          onPress={handleBiometricAuth} 
          activeOpacity={0.7}
          style={styles.biometricCircle}
        >
          <LinearGradient
            colors={['rgba(10, 132, 255, 0.05)', 'rgba(10, 132, 255, 0.15)']}
            style={styles.biometricInner}
          >
            <Ionicons name="finger-print" size={100} color={COLORS.primary} />
          </LinearGradient>
          <View style={styles.ripple1} />
          <View style={styles.ripple2} />
        </TouchableOpacity>
        
        <ThemedText variant="h3" color={COLORS.primary} weight="700" style={styles.tapText}>
          TAP TO SCAN
        </ThemedText>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.iconBg}>
          <Ionicons name="shield-checkmark" size={24} color={COLORS.success} />
        </View>
        <View style={styles.infoTextContainer}>
          <ThemedText variant="h3" style={{ fontSize: 16 }}>Secure Authentication</ThemedText>
          <ThemedText variant="caption">
            We use your device's native secure enclave. No biometric data is stored on our servers.
          </ThemedText>
        </View>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.xxl,
    marginTop: SPACING.md,
  },
  subtitle: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    lineHeight: 22,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  biometricCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  biometricInner: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(10, 132, 255, 0.2)',
    ...SHADOWS.medium,
  },
  ripple1: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: 'rgba(10, 132, 255, 0.1)',
  },
  ripple2: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(10, 132, 255, 0.05)',
  },
  tapText: {
    marginTop: SPACING.xl,
    letterSpacing: 1.5,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 24,
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.success + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: SPACING.md,
  },
});

export default FingerprintVerificationScreen;
