import React, { useState, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  Alert,
  ScrollView,
  Animated,
  Pressable,
  Platform,
  StatusBar,
  SafeAreaView
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GRADIENTS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = width * 0.78;

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const DashboardScreen = ({ navigation }: Props) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, logout } = useAuth();
  
  // Drawer Animation
  const drawerAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const toggleDrawer = (open: boolean) => {
    setIsDrawerOpen(open);
    Animated.parallel([
      Animated.timing(drawerAnim, {
        toValue: open ? 0 : -DRAWER_WIDTH,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: open ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: "destructive",
          onPress: () => {
            toggleDrawer(false);
            logout();
          }
        }
      ]
    );
  };

  const SidebarItem = ({ icon, label, onPress, active = false }: any) => (
    <TouchableOpacity 
      style={[styles.sidebarItem, active && styles.sidebarItemActive]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.sidebarIconContainer, active && styles.sidebarIconActive]}>
        <Ionicons name={icon} size={22} color={active ? COLORS.primary : COLORS.textLight} />
      </View>
      <ThemedText 
        variant="body" 
        weight={active ? "700" : "500"} 
        color={active ? COLORS.primary : COLORS.text}
      >
        {label}
      </ThemedText>
    </TouchableOpacity>
  );

  const Drawer = () => (
    <View style={[StyleSheet.absoluteFill, { zIndex: 9999 }]} pointerEvents={isDrawerOpen ? 'auto' : 'none'}>
      <Animated.View 
        style={[styles.drawerOverlay, { opacity: overlayOpacity }]}
      >
        <Pressable style={{ flex: 1 }} onPress={() => toggleDrawer(false)} />
      </Animated.View>
      
      <Animated.View style={[styles.drawerContainer, { transform: [{ translateX: drawerAnim }] }]}>
        <SafeAreaView style={styles.drawerSafeContent}>
          <View style={styles.drawerHeader}>
            <View style={styles.profileSection}>
              <View style={styles.avatarContainer}>
                <LinearGradient colors={GRADIENTS.primary as any} style={styles.avatarGradient}>
                  <ThemedText variant="h2" color={COLORS.white} weight="800">RS</ThemedText>
                </LinearGradient>
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                </View>
              </View>
              <View style={styles.profileInfo}>
                <ThemedText variant="h3" weight="700">Rahul Sharma</ThemedText>
                <ThemedText variant="caption" color={COLORS.textLight}>{user?.phoneNumber || '+91 9876543210'}</ThemedText>
              </View>
            </View>
          </View>

          <ScrollView style={styles.drawerScroll} showsVerticalScrollIndicator={false}>
            <SidebarItem icon="grid-outline" label="Dashboard" active={true} onPress={() => toggleDrawer(false)} />
            <SidebarItem icon="person-outline" label="Profile" onPress={() => toggleDrawer(false)} />
            <SidebarItem icon="document-text-outline" label="Personal Details" onPress={() => { toggleDrawer(false); navigation.navigate('PersonalDetails'); }} />
            <SidebarItem icon="card-outline" label="Aadhaar Verification" onPress={() => { toggleDrawer(false); navigation.navigate('KYCMethodSelection'); }} />
            <SidebarItem icon="scan-outline" label="Face Verification" onPress={() => { toggleDrawer(false); navigation.navigate('FaceVerification'); }} />
            <View style={styles.divider} />
            <SidebarItem icon="shield-checkmark-outline" label="Security Center" onPress={() => toggleDrawer(false)} />
            <SidebarItem icon="notifications-outline" label="Notifications" onPress={() => toggleDrawer(false)} />
            <SidebarItem icon="settings-outline" label="Settings" onPress={() => toggleDrawer(false)} />
            <SidebarItem icon="help-circle-outline" label="Help & Support" onPress={() => toggleDrawer(false)} />
          </ScrollView>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color={COLORS.error} />
            <ThemedText variant="body" weight="700" color={COLORS.error} style={{ marginLeft: 12 }}>Logout</ThemedText>
          </TouchableOpacity>
        </SafeAreaView>
      </Animated.View>
    </View>
  );

  const HeaderLeft = (
    <TouchableOpacity onPress={() => toggleDrawer(true)} style={styles.menuButton}>
      <Ionicons name="menu-outline" size={30} color={COLORS.text} />
    </TouchableOpacity>
  );

  const toggleLanguage = () => {
    const langs: ('en' | 'ta' | 'hi')[] = ['en', 'ta', 'hi'];
    const nextIndex = (langs.indexOf(language) + 1) % langs.length;
    setLanguage(langs[nextIndex]);
  };

  const HeaderRight = (
    <View style={styles.headerRightRow}>
      <TouchableOpacity onPress={toggleLanguage} style={styles.langButton}>
        <ThemedText variant="label" style={styles.langText}>{language.toUpperCase()}</ThemedText>
      </TouchableOpacity>
      <TouchableOpacity style={styles.notificationBtn}>
        <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
        <View style={styles.notificationDot} />
      </TouchableOpacity>
    </View>
  );

  const services = [
    { name: t('dashboard.bankHistory'), icon: 'list-outline', color: '#6366F1' },
    { name: t('dashboard.loans'), icon: 'cash-outline', color: '#10B981' },
    { name: t('dashboard.transactions'), icon: 'swap-horizontal-outline', color: '#F59E0B' },
    { name: t('dashboard.services'), icon: 'grid-outline', color: '#EC4899' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Drawer />
      <ScreenLayout 
        title="" 
        showBack={false}
        headerLeft={HeaderLeft}
        headerRight={HeaderRight}
      >
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContainer}
        >
          <View style={styles.welcomeHeader}>
            <ThemedText variant="caption" color={COLORS.textLight}>{t('dashboard.welcome')}</ThemedText>
            <ThemedText variant="h1" style={styles.userTitle}>{t('dashboard.user')}</ThemedText>
          </View>

          {/* KYC Option 1: New User */}
          <TouchableOpacity 
            activeOpacity={0.9} 
            onPress={() => navigation.navigate('PersonalDetails')}
            style={styles.kycCardContainer}
          >
            <LinearGradient
              colors={GRADIENTS.primary as any}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.kycCard}
            >
              <View style={styles.kycCardLeft}>
                <View style={styles.cardBadge}>
                  <ThemedText variant="label" color={COLORS.white} style={styles.badgeText}>{t('dashboard.newUser')}</ThemedText>
                </View>
                <ThemedText variant="h2" color={COLORS.white} weight="700" style={styles.kycTitle}>{t('dashboard.completeKyc')}</ThemedText>
                <ThemedText variant="caption" color="rgba(255, 255, 255, 0.85)" style={styles.kycSubtitle}>
                  {t('dashboard.fullProcess')}
                </ThemedText>
                <View style={styles.kycButton}>
                  <ThemedText variant="label" color={COLORS.primary} weight="700">{t('common.continue')}</ThemedText>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.primary} style={{ marginLeft: 6 }} />
                </View>
              </View>
              <View style={styles.kycCardRight}>
                <View style={styles.kycIconCircle}>
                  <Ionicons name="person-add-outline" size={36} color={COLORS.white} />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* KYC Option 2: Blockchain Update */}
          <TouchableOpacity 
            activeOpacity={0.9} 
            onPress={() => Alert.alert("Coming Soon", "Blockchain KYC Update feature will be available soon!")}
            style={styles.kycCardContainer}
          >
            <View style={[styles.kycCard, styles.whiteCard]}>
              <View style={styles.kycCardLeft}>
                <View style={[styles.cardBadge, styles.lightBadge]}>
                  <ThemedText variant="label" color={COLORS.primary} style={styles.badgeText}>{t('dashboard.blockchainVerified')}</ThemedText>
                </View>
                <ThemedText variant="h2" weight="700" style={styles.kycTitle}>{t('dashboard.updateKyc')}</ThemedText>
                <ThemedText variant="caption" color={COLORS.textLight} style={styles.kycSubtitle}>{t('dashboard.blockchainDesc')}</ThemedText>
                <View style={styles.indicatorRow}>
                  <Ionicons name="flash" size={14} color={COLORS.warning} />
                  <ThemedText variant="caption" weight="600" color={COLORS.textLight} style={styles.indicatorText}>{t('dashboard.fastVerification')}</ThemedText>
                </View>
              </View>
              <View style={styles.kycCardRight}>
                <View style={[styles.kycIconCircle, styles.successCircle]}>
                  <Ionicons name="link-outline" size={36} color={COLORS.success} />
                </View>
              </View>
            </View>
          </TouchableOpacity>

          <ThemedText variant="h3" weight="700" style={styles.sectionTitle}>{t('dashboard.bankingServices')}</ThemedText>
          
          <View style={styles.servicesGrid}>
            {services.map((service, index) => (
              <TouchableOpacity 
                key={index}
                style={styles.serviceCard}
                onPress={() => Alert.alert("Action Required", "Please complete your KYC first.")}
                activeOpacity={0.7}
              >
                <View style={[styles.serviceIconBg, { backgroundColor: service.color + '12' }]}>
                  <Ionicons name={service.icon as any} size={26} color={service.color} />
                </View>
                <ThemedText variant="label" weight="600" align="center">{service.name}</ThemedText>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </ScreenLayout>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingTop: SPACING.md,
  },
  welcomeHeader: {
    marginBottom: SPACING.xl,
  },
  userTitle: {
    marginTop: 4,
  },
  kycCardContainer: {
    marginBottom: SPACING.xl,
  },
  kycCard: {
    flexDirection: 'row',
    borderRadius: 28,
    padding: SPACING.lg,
    alignItems: 'center',
    minHeight: 180,
    ...SHADOWS.medium,
  },
  whiteCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kycCardLeft: {
    flex: 1,
  },
  cardBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  lightBadge: {
    backgroundColor: COLORS.primary + '12',
  },
  badgeText: {
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  kycTitle: {
    marginBottom: 6,
  },
  kycSubtitle: {
    marginBottom: 16,
    lineHeight: 18,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicatorText: {
    marginLeft: 6,
  },
  kycButton: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: 'center',
    ...SHADOWS.soft,
  },
  kycCardRight: {
    marginLeft: SPACING.md,
  },
  kycIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  successCircle: {
    backgroundColor: COLORS.success + '10',
    borderColor: COLORS.success + '20',
  },
  sectionTitle: {
    marginBottom: SPACING.lg,
    marginTop: 10,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceCard: {
    width: '47.5%',
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 24,
    marginBottom: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  serviceIconBg: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  // Header Styles
  menuButton: {
    padding: 4,
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  langButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.border,
    borderRadius: 10,
    marginRight: 12,
  },
  langText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.error,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  // Drawer Styles
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  drawerContainer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: COLORS.white,
    ...SHADOWS.strong,
  },
  drawerSafeContent: {
    flex: 1,
  },
  drawerHeader: {
    padding: SPACING.xl,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 20 : 20,
    backgroundColor: '#F9FBFF',
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarGradient: {
    width: 64,
    height: 64,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 2,
    ...SHADOWS.soft,
  },
  profileInfo: {
    marginLeft: 18,
  },
  drawerScroll: {
    flex: 1,
    padding: SPACING.md,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 6,
  },
  sidebarItemActive: {
    backgroundColor: COLORS.primary + '10',
  },
  sidebarIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  sidebarIconActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.soft,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 18,
    marginHorizontal: 12,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.xl,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFF8F8',
  }
});

export default DashboardScreen;
