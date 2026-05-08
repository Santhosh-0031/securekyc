import React, { useState } from 'react';
import { 
  View, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Platform, 
  KeyboardAvoidingView, 
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import { StateSelector } from '../components/StateSelector';
import ProgressHeader from '../components/ProgressHeader';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const AddressDetailsScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const [state, setState] = useState('');
  const [isSameAddress, setIsSameAddress] = useState(true);

  const Footer = (
    <TouchableOpacity 
      style={styles.button}
      onPress={() => navigation.navigate('KYCMethodSelection')}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={GRADIENTS.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientButton}
      >
        <ThemedText variant="h3" color={COLORS.white} style={styles.buttonText}>{t('common.continue')}</ThemedText>
        <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <ScreenLayout 
      title="Address Details" 
      footer={Footer}
    >
      <ProgressHeader currentStep={3} totalSteps={12} title="Address Details" />
      
      <View style={styles.formCard}>
        <ThemedText variant="h3" style={styles.sectionTitle}>Permanent Address</ThemedText>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>Address Line 1</ThemedText>
          <TextInput style={styles.input} placeholder="House No., Flat Name" placeholderTextColor={COLORS.textLight} />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>Address Line 2</ThemedText>
          <TextInput style={styles.input} placeholder="Area, Landmark" placeholderTextColor={COLORS.textLight} />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>Pincode</ThemedText>
          <TextInput 
            style={styles.input} 
            placeholder="6-digit pincode" 
            placeholderTextColor={COLORS.textLight}
            keyboardType="numeric"
            maxLength={6}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: SPACING.sm }]}>
            <ThemedText variant="label" style={styles.label}>City</ThemedText>
            <TextInput style={styles.input} placeholder="City" placeholderTextColor={COLORS.textLight} />
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: SPACING.sm }]}>
            <StateSelector 
              selectedState={state} 
              onSelect={setState} 
              label="State"
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>Country</ThemedText>
          <TextInput 
            style={[styles.input, { backgroundColor: '#F1F5F9', color: COLORS.textLight }]} 
            value="India" 
            editable={false}
          />
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.formCard, styles.checkboxCard]} 
        activeOpacity={0.8}
        onPress={() => setIsSameAddress(!isSameAddress)}
      >
        <View style={styles.checkboxRow}>
          <View style={[styles.checkbox, isSameAddress && styles.checkboxActive]}>
            {isSameAddress && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
          </View>
          <ThemedText variant="body" weight="600" style={styles.checkboxLabel}>
            Current address is same as permanent address
          </ThemedText>
        </View>
      </TouchableOpacity>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  flexContainer: {
    flex: 1,
  },
  formCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.medium,
    marginBottom: SPACING.lg,
  },
  checkboxCard: {
    padding: SPACING.md,
  },
  sectionTitle: {
    marginBottom: SPACING.lg,
  },
  inputGroup: {
    width: '100%',
    marginBottom: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    width: '100%',
  },
  label: {
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxLabel: {
    flex: 1,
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
    marginRight: SPACING.sm,
  },
});

export default AddressDetailsScreen;

