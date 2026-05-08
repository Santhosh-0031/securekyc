import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView, 
  Platform,
  Dimensions
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ProgressHeader from '../components/ProgressHeader';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';
import { useLanguage } from '../context/LanguageContext';

const { width } = Dimensions.get('window');

type Props = {
  navigation: StackNavigationProp<any, any>;
};

import { ScreenLayout } from '../components/ScreenLayout';

const DeclarationScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const [consents, setConsents] = useState([false, false, false]);

  const toggleConsent = (index: number) => {
    const newConsents = [...consents];
    newConsents[index] = !newConsents[index];
    setConsents(newConsents);
  };

  const allChecked = consents.every(c => c === true);

  const SummaryItem = ({ label, value, icon }: { label: string, value: string, icon: string }) => (
    <View style={styles.summaryItem}>
      <Ionicons name={icon as any} size={18} color={COLORS.primary} style={styles.summaryIcon} />
      <View>
        <Text style={styles.summaryLabel}>{label}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
      </View>
    </View>
  );

  const Footer = (
    <TouchableOpacity 
      style={[styles.button, !allChecked && styles.buttonDisabled]}
      disabled={!allChecked}
      onPress={() => navigation.navigate('KYCSuccess')}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={!allChecked ? ['#CBD5E1', '#94A3B8'] : GRADIENTS.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientButton}
      >
        <Text style={styles.buttonText}>{t('common.submit')}</Text>
        <Ionicons name="send-outline" size={20} color={COLORS.white} />
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <ScreenLayout 
      title={t('declaration.title')} 
      footer={Footer}
    >
      <ProgressHeader currentStep={11} totalSteps={12} title={t('declaration.title')} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('declaration.title')}</Text>
        <Text style={styles.headerSubtitle}>{t('declaration.subtitle')}</Text>
      </View>

      {/* Summary Section */}
      <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>{t('declaration.summary')}</Text>
        <View style={styles.summaryGrid}>
          <SummaryItem label="Full Name" value="Rahul Sharma" icon="person-outline" />
          <SummaryItem label="Aadhaar" value="XXXX XXXX 8892" icon="card-outline" />
          <SummaryItem label="Mobile" value="+91 98765 43210" icon="call-outline" />
          <SummaryItem label="KYC Status" value="Verification Pending" icon="time-outline" />
        </View>
      </View>

      {/* Document Status */}
      <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>{t('declaration.documents')}</Text>
        <View style={styles.docStatusRow}>
          <View style={styles.docStatusItem}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            <Text style={styles.docStatusText}>PAN Card Front</Text>
          </View>
          <View style={styles.docStatusItem}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            <Text style={styles.docStatusText}>PAN Card Back</Text>
          </View>
        </View>
      </View>

      <View style={styles.termsCard}>
        <LinearGradient
          colors={['#F8FAFC', '#F1F5F9']}
          style={styles.termsHeader}
        >
          <Ionicons name="document-text-outline" size={20} color={COLORS.primary} />
          <Text style={styles.termsTitle}>Declaration of Content</Text>
        </LinearGradient>
        <View style={styles.termsBody}>
          <Text style={styles.termsText}>
            I hereby declare that the information provided by me in this application is true and correct to the best of my knowledge and belief. I undertake to inform the bank of any changes therein, immediately. 
            {"\n\n"}
            In case any of the above information is found to be false or untrue or misleading or misrepresenting, I am aware that I may be held liable for it under applicable laws.
          </Text>
        </View>
      </View>

      <View style={styles.consentList}>
        <TouchableOpacity 
          style={[styles.consentItem, consents[0] && styles.consentItemActive]} 
          onPress={() => toggleConsent(0)} 
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, consents[0] && styles.checkboxActive]}>
            {consents[0] && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
          </View>
          <Text style={[styles.consentLabel, consents[0] && styles.consentLabelActive]}>
            {t('declaration.terms')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.consentItem, consents[1] && styles.consentItemActive]} 
          onPress={() => toggleConsent(1)} 
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, consents[1] && styles.checkboxActive]}>
            {consents[1] && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
          </View>
          <Text style={[styles.consentLabel, consents[1] && styles.consentLabelActive]}>
            I am a tax resident of India and not a resident of any other country.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.consentItem, consents[2] && styles.consentItemActive]} 
          onPress={() => toggleConsent(2)} 
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, consents[2] && styles.checkboxActive]}>
            {consents[2] && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
          </View>
          <Text style={[styles.consentLabel, consents[2] && styles.consentLabelActive]}>
            {t('declaration.consent')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.xl,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    lineHeight: 24,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.xl,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  summaryIcon: {
    marginRight: 10,
    opacity: 0.8,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '700',
    marginTop: 2,
  },
  docStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  docStatusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  docStatusText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '700',
    marginLeft: 6,
  },
  termsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.xl,
    overflow: 'hidden',
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  termsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  termsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginLeft: 10,
  },
  termsBody: {
    padding: SPACING.lg,
  },
  termsText: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 22,
  },
  consentList: {
    marginBottom: SPACING.xl,
  },
  consentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  consentItemActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0F7FF',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  checkboxActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  consentLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 20,
    flex: 1,
    fontWeight: '500',
  },
  consentLabelActive: {
    color: COLORS.text,
    fontWeight: '600',
  },
  button: {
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
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    marginRight: SPACING.sm,
  },
});

export default DeclarationScreen;
