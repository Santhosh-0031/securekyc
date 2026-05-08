import React from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GRADIENTS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import ProgressHeader from '../components/ProgressHeader';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const KYCStartScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();

  const Footer = (
    <TouchableOpacity 
      style={styles.button}
      onPress={() => navigation.navigate('PersonalDetails')}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={GRADIENTS.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientButton}
      >
        <ThemedText variant="h3" color={COLORS.white} style={styles.buttonText}>{t('kycStart.begin')}</ThemedText>
        <Ionicons name="arrow-forward" size={22} color={COLORS.white} />
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <ScreenLayout 
      title="KYC Initiation" 
      footer={Footer}
    >
      <ProgressHeader currentStep={1} totalSteps={12} title="KYC Initiation" />
      
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <LinearGradient
            colors={GRADIENTS.primary}
            style={styles.iconGradient}
          >
            <Ionicons name="shield-checkmark" size={48} color={COLORS.white} />
          </LinearGradient>
        </View>
        <ThemedText variant="h1" align="center" style={styles.mainTitle}>{t('kycStart.title')}</ThemedText>
        <ThemedText variant="body" align="center" color={COLORS.textLight} style={styles.subtitle}>
          {t('kycStart.subtitle')}
        </ThemedText>
      </View>

      <View style={styles.infoCard}>
        <ThemedText variant="h3" style={styles.infoTitle}>{t('kycStart.needTitle')}</ThemedText>
        
        <View style={styles.infoItem}>
          <View style={styles.itemIconBg}>
            <Ionicons name="card-outline" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.itemTextContainer}>
            <ThemedText variant="h3">{t('kycStart.aadhaarTitle')}</ThemedText>
            <ThemedText variant="caption" color={COLORS.textLight}>{t('kycStart.aadhaarSub')}</ThemedText>
          </View>
        </View>
        
        <View style={styles.infoItem}>
          <View style={styles.itemIconBg}>
            <Ionicons name="phone-portrait-outline" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.itemTextContainer}>
            <ThemedText variant="h3">{t('kycStart.mobileTitle')}</ThemedText>
            <ThemedText variant="caption" color={COLORS.textLight}>{t('kycStart.mobileSub')}</ThemedText>
          </View>
        </View>
        
        <View style={styles.infoItem}>
          <View style={styles.itemIconBg}>
            <Ionicons name="videocam-outline" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.itemTextContainer}>
            <ThemedText variant="h3">{t('kycStart.videoTitle')}</ThemedText>
            <ThemedText variant="caption" color={COLORS.textLight}>{t('kycStart.videoSub')}</ThemedText>
          </View>
        </View>
      </View>

      <View style={styles.secureNotice}>
        <Ionicons name="lock-closed" size={18} color={COLORS.success} />
        <ThemedText variant="caption" weight="700" color={COLORS.success} style={styles.secureText}>
          {t('kycStart.secureNotice')}
        </ThemedText>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    marginTop: SPACING.md,
  },
  iconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  iconGradient: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainTitle: {
    marginBottom: SPACING.xs,
  },
  subtitle: {
    paddingHorizontal: SPACING.sm,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoTitle: {
    marginBottom: SPACING.lg,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    width: '100%',
  },
  itemIconBg: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(0, 85, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  itemTextContainer: {
    flex: 1,
  },
  secureNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xl,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'center',
  },
  secureText: {
    marginLeft: 8,
  },
  button: {
    width: '100%',
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  gradientButton: {
    flexDirection: 'row',
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    marginRight: 10,
  },
});

export default KYCStartScreen;

