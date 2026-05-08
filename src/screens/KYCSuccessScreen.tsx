import React, { useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  Animated, 
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, SHADOWS, GRADIENTS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import { FintechButton } from '../components/FintechButton';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const KYCSuccessScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const scaleValue = useRef(new Animated.Value(0)).current;
  const opacityValue = useRef(new Animated.Value(0)).current;
  const slideValue = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.spring(scaleValue, {
        toValue: 1,
        tension: 50,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(slideValue, {
          toValue: 0,
          tension: 40,
          friction: 8,
          useNativeDriver: true,
        })
      ])
    ]).start();
  }, []);

  const Footer = (
    <FintechButton 
      title={t('success.goDashboard')}
      onPress={() => navigation.navigate('Dashboard')}
      icon="home-outline"
    />
  );

  return (
    <ScreenLayout 
      title="Success" 
      showBack={false}
      footer={Footer}
    >
      <View style={styles.content}>
        <Animated.View style={[styles.iconContainer, { transform: [{ scale: scaleValue }] }]}>
          <LinearGradient
            colors={['#10B981', '#059669']}
            style={styles.iconGradient}
          >
            <Ionicons name="checkmark" size={60} color={COLORS.white} />
          </LinearGradient>
          <View style={styles.iconRipple} />
        </Animated.View>
        
        <Animated.View style={{ 
          opacity: opacityValue, 
          transform: [{ translateY: slideValue }],
          alignItems: 'center', 
          width: '100%' 
        }}>
          <ThemedText variant="hero" align="center" style={styles.title}>{t('success.title')}</ThemedText>
          <ThemedText variant="body" align="center" color={COLORS.textLight} style={styles.subtitle}>
            {t('success.subtitle')}
          </ThemedText>

          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <ThemedText variant="label">{t('success.refId')}</ThemedText>
              <ThemedText variant="h3">#KYC-98234107</ThemedText>
            </View>
            <View style={styles.detailRow}>
              <ThemedText variant="label">{t('success.submissionDate')}</ThemedText>
              <ThemedText variant="h3">May 02, 2026</ThemedText>
            </View>
            <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
              <ThemedText variant="label">{t('success.status')}</ThemedText>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <ThemedText variant="label" color="#D97706" style={{ textTransform: 'none' }}>{t('success.underReview')}</ThemedText>
              </View>
            </View>
          </View>

          <View style={styles.nextStepsCard}>
            <ThemedText variant="h3" style={styles.nextStepsTitle}>{t('success.nextSteps')}</ThemedText>
            {[1, 2, 3].map((step) => (
              <View key={step} style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <ThemedText variant="caption" weight="700" color={COLORS.white}>{step}</ThemedText>
                </View>
                <ThemedText variant="body" style={styles.stepText}>{t(`success.step${step}`)}</ThemedText>
              </View>
            ))}
          </View>
        </Animated.View>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    paddingTop: SPACING.xl,
  },
  iconContainer: {
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
    position: 'relative',
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    ...SHADOWS.medium,
  },
  iconRipple: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    zIndex: 1,
  },
  title: {
    marginBottom: SPACING.md,
  },
  subtitle: {
    marginBottom: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    lineHeight: 22,
  },
  detailsCard: {
    backgroundColor: COLORS.white,
    width: '100%',
    borderRadius: 24,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.warning,
    marginRight: 6,
  },
  nextStepsCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  nextStepsTitle: {
    marginBottom: SPACING.md,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
  },
});

export default KYCSuccessScreen;
