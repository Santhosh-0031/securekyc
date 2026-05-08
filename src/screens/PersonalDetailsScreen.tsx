import React, { useState } from 'react';
import { 
  View, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Platform, 
  Alert,
  Modal,
  FlatList,
  Pressable
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import ProgressHeader from '../components/ProgressHeader';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const PersonalDetailsScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const [title, setTitle] = useState('Mr');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Date Picker State
  const [tempDay, setTempDay] = useState('01');
  const [tempMonth, setTempMonth] = useState('01');
  const [tempYear, setTempYear] = useState('1995');

  const titles = ['Mr', 'Ms', 'Mrs', 'Dr'];
  const genders = ['Male', 'Female', 'Other'];
  
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => (currentYear - 18 - i).toString()); // 18+ years old

  const showTitlePicker = () => {
    Alert.alert('Select Title', '', titles.map(t => ({
      text: t,
      onPress: () => setTitle(t)
    })));
  };

  const handleConfirmDate = () => {
    setDob(`${tempDay}/${tempMonth}/${tempYear}`);
    setShowDatePicker(false);
  };

  const DatePickerModal = () => (
    <Modal
      visible={showDatePicker}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowDatePicker(false)}
    >
      <Pressable style={styles.modalOverlay} onPress={() => setShowDatePicker(false)}>
        <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
          <View style={styles.modalHeader}>
            <ThemedText variant="h3">Select Date of Birth</ThemedText>
            <TouchableOpacity onPress={() => setShowDatePicker(false)}>
              <Ionicons name="close" size={24} color={COLORS.textLight} />
            </TouchableOpacity>
          </View>

          <View style={styles.pickerContainer}>
            <View style={styles.pickerColumn}>
              <ThemedText variant="caption" align="center" style={{ marginBottom: 8 }}>Day</ThemedText>
              <FlatList
                data={days}
                keyExtractor={(item) => item}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    onPress={() => setTempDay(item)}
                    style={[styles.pickerItem, tempDay === item && styles.pickerItemActive]}
                  >
                    <ThemedText weight={tempDay === item ? "700" : "500"} color={tempDay === item ? COLORS.primary : COLORS.text}>
                      {item}
                    </ThemedText>
                  </TouchableOpacity>
                )}
              />
            </View>
            <View style={styles.pickerColumn}>
              <ThemedText variant="caption" align="center" style={{ marginBottom: 8 }}>Month</ThemedText>
              <FlatList
                data={months}
                keyExtractor={(item) => item}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    onPress={() => setTempMonth(item)}
                    style={[styles.pickerItem, tempMonth === item && styles.pickerItemActive]}
                  >
                    <ThemedText weight={tempMonth === item ? "700" : "500"} color={tempMonth === item ? COLORS.primary : COLORS.text}>
                      {item}
                    </ThemedText>
                  </TouchableOpacity>
                )}
              />
            </View>
            <View style={styles.pickerColumn}>
              <ThemedText variant="caption" align="center" style={{ marginBottom: 8 }}>Year</ThemedText>
              <FlatList
                data={years}
                keyExtractor={(item) => item}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    onPress={() => setTempYear(item)}
                    style={[styles.pickerItem, tempYear === item && styles.pickerItemActive]}
                  >
                    <ThemedText weight={tempYear === item ? "700" : "500"} color={tempYear === item ? COLORS.primary : COLORS.text}>
                      {item}
                    </ThemedText>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmDate}>
            <LinearGradient
              colors={GRADIENTS.primary}
              style={styles.confirmGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <ThemedText color={COLORS.white} weight="700">Confirm Selection</ThemedText>
            </LinearGradient>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );

  const Footer = (
    <TouchableOpacity 
      style={styles.button}
      onPress={() => navigation.navigate('AddressDetails')}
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
      title={t('personal.title')} 
      footer={Footer}
    >
      <ProgressHeader currentStep={2} totalSteps={12} title={t('personal.title')} />
      <DatePickerModal />
      
      <View style={styles.formCard}>
        <ThemedText variant="h3" style={styles.sectionTitle}>{t('personal.basicInfo')}</ThemedText>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>Title</ThemedText>
          <TouchableOpacity style={styles.pickerTrigger} onPress={showTitlePicker} activeOpacity={0.7}>
            <ThemedText variant="body" weight="500">{title}</ThemedText>
            <Ionicons name="chevron-down" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>{t('personal.firstName')}</ThemedText>
          <TextInput 
            style={styles.input} 
            placeholder="As per PAN/Aadhaar" 
            placeholderTextColor={COLORS.textLight} 
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>{t('personal.middleName')}</ThemedText>
          <TextInput 
            style={styles.input} 
            placeholder="Middle Name" 
            placeholderTextColor={COLORS.textLight} 
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>{t('personal.lastName')}</ThemedText>
          <TextInput 
            style={styles.input} 
            placeholder="Last Name" 
            placeholderTextColor={COLORS.textLight} 
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>{t('personal.dob')}</ThemedText>
          <TouchableOpacity 
            style={styles.inputWithIcon} 
            activeOpacity={0.7}
            onPress={() => setShowDatePicker(true)}
          >
            <ThemedText 
              variant="body" 
              color={dob ? COLORS.text : COLORS.textLight} 
              style={[styles.input, { flex: 1, borderWidth: 0, paddingVertical: 12 }]}
            >
              {dob || "DD/MM/YYYY"}
            </ThemedText>
            <Ionicons name="calendar-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>{t('personal.gender')}</ThemedText>
          <View style={styles.radioGroup}>
            {genders.map(g => (
              <TouchableOpacity 
                key={g} 
                style={[styles.radioButton, gender === g && styles.radioButtonActive]}
                onPress={() => setGender(g)}
                activeOpacity={0.7}
              >
                <View style={[styles.radioOuter, gender === g && styles.radioOuterActive]}>
                  {gender === g && <View style={styles.radioInner} />}
                </View>
                <ThemedText 
                  variant="caption" 
                  weight={gender === g ? "700" : "500"} 
                  color={gender === g ? COLORS.primary : COLORS.textLight}
                >
                  {g}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>{t('personal.mobile')}</ThemedText>
          <TextInput 
            style={[styles.input, { backgroundColor: '#F1F5F9', color: COLORS.textLight }]} 
            value="+91 9876543210"
            editable={false}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText variant="label" style={styles.label}>{t('personal.email')}</ThemedText>
          <TextInput 
            style={styles.input} 
            placeholder="email@example.com" 
            placeholderTextColor={COLORS.textLight}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.medium,
  },
  sectionTitle: {
    marginBottom: SPACING.lg,
  },
  inputGroup: {
    width: '100%',
    marginBottom: SPACING.md,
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
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
  },
  inputIcon: {
    paddingRight: SPACING.md,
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
    paddingVertical: 12,
  },
  radioGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    flex: 0.31,
  },
  radioButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0F7FF',
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  radioOuterActive: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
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
  // Date Picker Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  pickerContainer: {
    flexDirection: 'row',
    height: 250,
    marginBottom: SPACING.xl,
  },
  pickerColumn: {
    flex: 1,
    paddingHorizontal: 4,
  },
  pickerItem: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm,
  },
  pickerItemActive: {
    backgroundColor: COLORS.primary + '10',
  },
  confirmBtn: {
    width: '100%',
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.button,
  },
  confirmGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  }
});

export default PersonalDetailsScreen;
