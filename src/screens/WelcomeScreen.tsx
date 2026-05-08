import React, { useRef, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  ScrollView, 
  Animated, 
  StatusBar,
  Platform,
  Easing,
  SafeAreaView
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ThemedText } from '../components/ThemedText';
import { FintechButton } from '../components/FintechButton';

const { width, height } = Dimensions.get('window');

type Props = {
  navigation: StackNavigationProp<any, any>;
};

// --- Sub-components ---

const LightMeshBackground = () => {
  const blob1Anim = useRef(new Animated.Value(0)).current;
  const blob2Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = (anim: Animated.Value, duration: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animate(blob1Anim, 10000);
    animate(blob2Anim, 15000);
  }, []);

  const blob1Style = {
    transform: [
      { translateX: blob1Anim.interpolate({ inputRange: [0, 1], outputRange: [-100, 100] }) },
      { translateY: blob1Anim.interpolate({ inputRange: [0, 1], outputRange: [-50, 100] }) },
    ],
  };

  const blob2Style = {
    transform: [
      { translateX: blob2Anim.interpolate({ inputRange: [0, 1], outputRange: [100, -100] }) },
      { translateY: blob2Anim.interpolate({ inputRange: [0, 1], outputRange: [150, -50] }) },
    ],
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient 
        colors={GRADIENTS.background as any} 
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[styles.blob, styles.blob1, blob1Style]} />
      <Animated.View style={[styles.blob, styles.blob2, blob2Style]} />
    </View>
  );
};

const ModernHeroIllustration = () => {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scanAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(scanAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const floatY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  const scanY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-40, 40],
  });

  return (
    <View style={styles.heroContainer}>
      <View style={styles.heroGlow} />
      <Animated.View style={[styles.heroMain, { transform: [{ translateY: floatY }] }]}>
        <View style={styles.outerRing} />
        <View style={styles.illustrationBox}>
          <LinearGradient colors={['#FFFFFF', '#F8FAFC']} style={styles.illustrationInner}>
            <Ionicons name="person-outline" size={50} color={COLORS.primary} />
            <Animated.View style={[styles.modernScanLine, { transform: [{ translateY: scanY }] }]} />
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </LinearGradient>
        </View>
        <View style={[styles.floatingIcon, styles.icon1]}>
          <View style={styles.miniIconBg}>
            <Ionicons name="shield-checkmark" size={14} color={COLORS.primary} />
          </View>
        </View>
        <View style={[styles.floatingIcon, styles.icon2]}>
          <View style={styles.miniIconBg}>
            <Ionicons name="lock-closed" size={14} color={COLORS.secondary} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
};

// --- Main Component ---

const WelcomeScreen = ({ navigation }: Props) => {
  const { language, setLanguage, t } = useLanguage();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const LanguageBtn = ({ lang, label }: { lang: 'en' | 'ta' | 'hi', label: string }) => (
    <TouchableOpacity 
      onPress={() => setLanguage(lang)}
      style={[styles.langBtn, language === lang && styles.langBtnActive]}
    >
      <ThemedText variant="caption" weight="700" color={language === lang ? COLORS.primary : COLORS.textMuted}>
        {label}
      </ThemedText>
    </TouchableOpacity>
  );

  const ContentSection = ({ title, items, iconColor }: { title: string, items: { title: string, desc: string, icon: any }[], iconColor: string }) => (
    <View style={styles.sectionContainer}>
      <ThemedText variant="label" color={COLORS.textMuted} style={styles.sectionLabel}>{title}</ThemedText>
      <View style={styles.grid}>
        {items.map((item, idx) => (
          <View key={idx} style={styles.gridItem}>
            <View style={[styles.itemIconBg, { backgroundColor: iconColor + '10' }]}>
              <Ionicons name={item.icon} size={20} color={iconColor} />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText variant="h3" style={{ fontSize: 15 }}>{item.title}</ThemedText>
              <ThemedText variant="caption">{item.desc}</ThemedText>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const HowItWorks = () => {
    const steps = [
      { id: 1, title: t('kycStart.aadhaarTitle'), desc: t('kycStart.aadhaarSub') },
      { id: 2, title: t('face.title'), desc: t('welcome.faceVerificationDesc') || t('face.subtitle') },
      { id: 3, title: t('kycStart.videoTitle'), desc: t('kycStart.videoSub') },
      { id: 4, title: t('welcome.secureIdentity'), desc: t('welcome.secureIdentityDesc') },
    ];

    return (
      <View style={styles.sectionContainer}>
        <ThemedText variant="label" color={COLORS.textMuted} style={styles.sectionLabel}>{t('success.nextSteps')}</ThemedText>
        {steps.map((step, idx) => (
          <View key={step.id} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <ThemedText variant="caption" weight="700" color={COLORS.primary}>{step.id}</ThemedText>
            </View>
            <View style={styles.stepContent}>
              <ThemedText variant="h3" style={{ fontSize: 15 }}>{step.title}</ThemedText>
              <ThemedText variant="caption">{step.desc}</ThemedText>
            </View>
            {idx < steps.length - 1 && <View style={styles.stepLine} />}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      <LightMeshBackground />
      
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerRow}>
          <View style={styles.logoRow}>
            <LinearGradient colors={GRADIENTS.primary as any} style={styles.logoIcon}>
              <Ionicons name="infinite" size={20} color="#FFF" />
            </LinearGradient>
            <ThemedText variant="h3" weight="800" color={COLORS.text} style={{ marginLeft: 6 }}>
              SecureKYC
            </ThemedText>
          </View>
          <View style={styles.langSelector}>
            <LanguageBtn lang="en" label="EN" />
            <LanguageBtn lang="ta" label="TA" />
            <LanguageBtn lang="hi" label="HI" />
          </View>
        </View>

        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            <ModernHeroIllustration />
            
            <View style={styles.textSection}>
              <ThemedText variant="hero" align="center" color={COLORS.text} style={styles.mainTitle}>
                {t('welcome.title')}
              </ThemedText>
              <ThemedText variant="body" align="center" color={COLORS.textLight} style={styles.subtitle}>
                {t('welcome.subtitle')}
              </ThemedText>
            </View>

            <ContentSection 
              title={t('kycStart.needTitle')}
              iconColor={COLORS.primary}
              items={[
                { title: t('welcome.secureIdentity'), desc: t('welcome.secureIdentityDesc'), icon: 'scan-outline' },
                { title: t('welcome.instantProcessing'), desc: t('welcome.instantProcessingDesc'), icon: 'flash-outline' },
              ]}
            />

            <ContentSection 
              title={t('welcome.bankGradeSecurity')}
              iconColor={COLORS.secondary}
              items={[
                { title: t('welcome.bankGradeSecurity'), desc: t('welcome.bankGradeSecurityDesc'), icon: 'lock-closed-outline' },
                { title: t('face.title'), desc: t('face.subtitle'), icon: 'videocam-outline' },
              ]}
            />

            <HowItWorks />

            <View style={styles.trustBanner}>
              <Ionicons name="shield-checkmark" size={20} color={COLORS.success} />
              <ThemedText variant="caption" weight="600" color={COLORS.textLight} style={{ marginLeft: 8 }}>
                {t('kycStart.secureNotice')}
              </ThemedText>
            </View>
          </Animated.View>
          <View style={{ height: SPACING.xl }} />
        </ScrollView>

        <View style={styles.footer}>
          <FintechButton 
            title={t('welcome.getStarted')}
            onPress={() => navigation.navigate('Login')}
            icon="arrow-forward"
            style={styles.getStartedBtn}
          />
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  blob: { position: 'absolute', borderRadius: 1000, opacity: 0.3 },
  blob1: { width: 250, height: 250, backgroundColor: '#E0F2FE', top: -50, right: -50 },
  blob2: { width: 300, height: 300, backgroundColor: '#DBEAFE', bottom: '15%', left: -80 },
  safeArea: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 12 : 12,
    paddingBottom: 10,
    zIndex: 100,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logoIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  langSelector: { flexDirection: 'row', backgroundColor: COLORS.border, borderRadius: 10, padding: 2 },
  langBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  langBtnActive: { backgroundColor: COLORS.white, ...SHADOWS.soft },
  scrollContent: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
  heroContainer: { height: 150, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  heroGlow: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(10, 132, 255, 0.08)' },
  heroMain: { width: 100, height: 100, justifyContent: 'center', alignItems: 'center' },
  outerRing: { position: 'absolute', width: 130, height: 130, borderRadius: 65, borderWidth: 1, borderColor: COLORS.inputBorder, borderStyle: 'dashed' },
  illustrationBox: { width: 85, height: 85, borderRadius: 20, backgroundColor: COLORS.white, ...SHADOWS.medium, padding: 6 },
  illustrationInner: { flex: 1, borderRadius: 14, justifyContent: 'center', alignItems: 'center', overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  modernScanLine: { position: 'absolute', width: '100%', height: 2, backgroundColor: COLORS.primary },
  corner: { position: 'absolute', width: 8, height: 8, borderColor: COLORS.primary },
  topLeft: { top: 10, left: 10, borderTopWidth: 2, borderLeftWidth: 2 },
  topRight: { top: 10, right: 10, borderTopWidth: 2, borderRightWidth: 2 },
  bottomLeft: { bottom: 10, left: 10, borderBottomWidth: 2, borderLeftWidth: 2 },
  bottomRight: { bottom: 10, right: 10, borderBottomWidth: 2, borderRightWidth: 2 },
  floatingIcon: { position: 'absolute', ...SHADOWS.soft },
  miniIconBg: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center' },
  icon1: { top: -5, right: -10 },
  icon2: { bottom: 0, left: -10 },
  textSection: { alignItems: 'center', marginBottom: SPACING.xl },
  mainTitle: { marginBottom: 8 },
  subtitle: { paddingHorizontal: 20 },
  sectionContainer: { marginBottom: SPACING.xl },
  sectionLabel: { marginBottom: SPACING.md, marginLeft: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridItem: { 
    width: '48%', 
    backgroundColor: COLORS.white, 
    borderRadius: 16, 
    padding: 12, 
    flexDirection: 'row', 
    alignItems: 'center', 
    ...SHADOWS.soft, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    marginBottom: 12
  },
  itemIconBg: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, position: 'relative' },
  stepNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.primary + '15', justifyContent: 'center', alignItems: 'center', marginRight: 12, zIndex: 2 },
  stepContent: { flex: 1 },
  stepLine: { position: 'absolute', left: 13.5, top: 28, width: 1, height: 16, backgroundColor: COLORS.primary + '20', zIndex: 1 },
  trustBanner: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    backgroundColor: COLORS.background, 
    padding: 12, 
    borderRadius: 12,
    marginTop: 10
  },
  footer: { 
    paddingHorizontal: SPACING.lg, 
    paddingTop: 10, 
    paddingBottom: Platform.OS === 'ios' ? 45 : 35, 
    backgroundColor: COLORS.surface, 
    borderTopWidth: 1, 
    borderColor: COLORS.border 
  },
  getStartedBtn: {
    marginBottom: 15,
  }
});

export default WelcomeScreen;
