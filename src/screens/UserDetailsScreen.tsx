import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { COLORS, SPACING } from '../theme';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import { FintechInput } from '../components/FintechInput';
import { FintechButton } from '../components/FintechButton';
import ProgressHeader from '../components/ProgressHeader';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const UserDetailsScreen = ({ navigation }: Props) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    gender: '',
    address: '',
    pincode: '',
    email: '',
  });

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const Footer = (
    <FintechButton 
      title="Continue to Aadhaar"
      onPress={() => navigation.navigate('AadhaarVerification')}
      icon="arrow-forward"
    />
  );

  return (
    <ScreenLayout 
      title="Personal Details" 
      footer={Footer}
    >
      <ProgressHeader currentStep={4} totalSteps={12} title="Personal Details" />
      
      <View style={styles.header}>
        <ThemedText variant="h1">Personal Details</ThemedText>
        <ThemedText variant="body" color={COLORS.textLight} style={styles.subtitle}>
          Please enter your details exactly as they appear on your documents.
        </ThemedText>
      </View>

      <View style={styles.formCard}>
        <FintechInput 
          label="First Name"
          placeholder="e.g. Rahul" 
          value={formData.firstName}
          onChangeText={(text) => handleChange('firstName', text)}
          icon="person-outline"
        />
        
        <FintechInput 
          label="Last Name"
          placeholder="e.g. Sharma" 
          value={formData.lastName}
          onChangeText={(text) => handleChange('lastName', text)}
          icon="person-outline"
        />

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <FintechInput 
              label="Date of Birth"
              placeholder="DD/MM/YYYY" 
              value={formData.dob}
              onChangeText={(text) => handleChange('dob', text)}
              icon="calendar-outline"
            />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <FintechInput 
              label="Gender"
              placeholder="M/F/O" 
              value={formData.gender}
              onChangeText={(text) => handleChange('gender', text)}
              icon="people-outline"
            />
          </View>
        </View>

        <FintechInput 
          label="Email Address"
          placeholder="name@example.com" 
          keyboardType="email-address"
          autoCapitalize="none"
          value={formData.email}
          onChangeText={(text) => handleChange('email', text)}
          icon="mail-outline"
        />

        <FintechInput 
          label="Address"
          placeholder="Full Address" 
          multiline
          numberOfLines={3}
          value={formData.address}
          onChangeText={(text) => handleChange('address', text)}
          icon="location-outline"
          containerStyle={{ height: 120 }}
          style={{ height: 100, textAlignVertical: 'top' }}
        />

        <FintechInput 
          label="Pincode"
          placeholder="e.g. 110001" 
          keyboardType="numeric"
          maxLength={6}
          value={formData.pincode}
          onChangeText={(text) => handleChange('pincode', text)}
          icon="map-outline"
        />
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.xl,
    marginTop: SPACING.md,
  },
  subtitle: {
    marginTop: SPACING.sm,
    lineHeight: 22,
  },
  formCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: {
    flexDirection: 'row',
  },
});

export default UserDetailsScreen;
