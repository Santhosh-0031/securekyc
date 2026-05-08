import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Platform } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import ProgressHeader from '../components/ProgressHeader';

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const KYCMethodSelectionScreen = ({ navigation }: Props) => {
  const methods = [
    {
      id: 'aadhaar_qr',
      title: 'Aadhaar QR Scan',
      desc: 'Verify instantly by scanning or uploading Aadhaar Secure QR.',
      icon: 'qr-code',
      color: '#10B981',
      route: 'AadhaarUpload'
    },
    {
      id: 'aadhaar',
      title: 'Aadhaar OTP',
      desc: 'Verification using Aadhaar linked mobile number.',
      icon: 'keypad',
      color: '#0055FF',
      route: 'AadhaarVerification'
    },
    {
      id: 'video',
      title: 'Video KYC',
      desc: 'Connect with our agent for live video verification.',
      icon: 'videocam',
      color: '#8E24AA',
      route: 'KYCMethodSelection' // Placeholder
    },
    {
      id: 'doc',
      title: 'Document Upload',
      desc: 'Upload physical documents for manual verification.',
      icon: 'cloud-upload',
      color: '#F57C00',
      route: 'DocumentUpload'
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ProgressHeader currentStep={4} totalSteps={10} title="KYC Method" />
      
      <ScrollView 
        style={styles.flexContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Select KYC Method</Text>
          <Text style={styles.headerSubtitle}>Choose how you want to complete your identity verification.</Text>
        </View>

        <View style={styles.methodsList}>
          {methods.map((method) => (
            <TouchableOpacity 
              key={method.id} 
              style={styles.methodCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate(method.route)}
            >
              <View style={[styles.methodIcon, { backgroundColor: `${method.color}15` }]}>
                <Ionicons name={method.icon as any} size={28} color={method.color} />
              </View>
              <View style={styles.methodContent}>
                <Text style={styles.methodTitle}>{method.title}</Text>
                <Text style={styles.methodDesc}>{method.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>Need help?</Text>
          <Text style={styles.helpText}>Contact our support team for assistance with the KYC process.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  flexContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    flexGrow: 1,
  },
  header: {
    marginBottom: 32,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0A2540',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#425466',
    lineHeight: 24,
  },
  methodsList: {
    marginBottom: 20,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#003366',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  methodIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  methodContent: {
    flex: 1,
    marginRight: 8,
  },
  methodTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A2540',
    marginBottom: 4,
  },
  methodDesc: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  helpSection: {
    marginTop: 'auto',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A2540',
    marginBottom: 4,
  },
  helpText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
});

export default KYCMethodSelectionScreen;
