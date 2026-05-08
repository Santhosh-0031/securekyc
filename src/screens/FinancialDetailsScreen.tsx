import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Platform, 
  Alert, 
  TextInput 
} from 'react-native';
import { ScreenLayout } from '../components/ScreenLayout';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ProgressHeader from '../components/ProgressHeader';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const FinancialDetailsScreen = ({ navigation }: Props) => {
  const [occupation, setOccupation] = useState('Salaried');
  const [incomeRange, setIncomeRange] = useState('5L - 10L');
  const [source, setSource] = useState('Salary');

  const occupations = ['Salaried', 'Self-Employed', 'Business', 'Student', 'Retired'];
  const incomeRanges = ['Under 2L', '2L - 5L', '5L - 10L', '10L - 25L', 'Above 25L'];
  const sources = ['Salary', 'Business Income', 'Investment', 'Inheritance', 'Agriculture'];

  const showPicker = (type: string, options: string[], setter: (val: string) => void) => {
    Alert.alert(`Select ${type}`, '', options.map(o => ({
      text: o,
      onPress: () => setter(o)
    })));
  };

  const Footer = (
    <TouchableOpacity 
      style={styles.button}
      onPress={() => navigation.navigate('FaceVerification')}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={GRADIENTS.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientButton}
      >
        <Text style={styles.buttonText}>Continue</Text>
        <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <ScreenLayout 
      title="Financial Profile" 
      footer={Footer}
    >
      <ProgressHeader currentStep={8} totalSteps={12} title="Financial Profile" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Professional Details</Text>
        <Text style={styles.headerSubtitle}>Please provide your professional and financial background to complete your profile.</Text>
      </View>

      <View style={styles.formCard}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Occupation Type</Text>
          <TouchableOpacity 
            style={styles.pickerTrigger} 
            onPress={() => showPicker('Occupation', occupations, setOccupation)}
            activeOpacity={0.7}
          >
            <View style={styles.pickerValueRow}>
              <Ionicons name="briefcase-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
              <Text style={styles.pickerText}>{occupation}</Text>
            </View>
            <Ionicons name="chevron-down" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Annual Income Range</Text>
          <TouchableOpacity 
            style={styles.pickerTrigger} 
            onPress={() => showPicker('Income Range', incomeRanges, setIncomeRange)}
            activeOpacity={0.7}
          >
            <View style={styles.pickerValueRow}>
              <Ionicons name="cash-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
              <Text style={styles.pickerText}>{incomeRange}</Text>
            </View>
            <Ionicons name="chevron-down" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Source of Income</Text>
          <TouchableOpacity 
            style={styles.pickerTrigger} 
            onPress={() => showPicker('Source', sources, setSource)}
            activeOpacity={0.7}
          >
            <View style={styles.pickerValueRow}>
              <Ionicons name="wallet-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
              <Text style={styles.pickerText}>{source}</Text>
            </View>
            <Ionicons name="chevron-down" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Purpose of Account</Text>
          <View style={styles.textInputWrapper}>
            <Ionicons name="help-circle-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="e.g. Savings, Investment" 
              placeholderTextColor={COLORS.textLight}
            />
          </View>
        </View>
      </View>
      
      <View style={styles.infoBox}>
        <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
        <Text style={styles.infoBoxText}>
          This information is required as per RBI guidelines for risk categorization.
        </Text>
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
  formCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.medium,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: SPACING.sm,
  },
  textInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  inputIcon: {
    marginRight: 12,
  },
  pickerTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
  },
  pickerValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xl,
    backgroundColor: '#EFF6FF',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  infoBoxText: {
    fontSize: 13,
    color: '#1E40AF',
    marginLeft: 10,
    flex: 1,
    lineHeight: 18,
    fontWeight: '500',
  },
  button: {
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.medium,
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

export default FinancialDetailsScreen;
