import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import KYCStartScreen from './src/screens/KYCStartScreen';
import PersonalDetailsScreen from './src/screens/PersonalDetailsScreen';
import AddressDetailsScreen from './src/screens/AddressDetailsScreen';
import KYCMethodSelectionScreen from './src/screens/KYCMethodSelectionScreen';
import AadhaarVerificationScreen from './src/screens/AadhaarVerificationScreen';
import OTPVerificationScreen from './src/screens/OTPVerificationScreen';
import DocumentUploadScreen from './src/screens/DocumentUploadScreen';
import FinancialDetailsScreen from './src/screens/FinancialDetailsScreen';
import FaceVerificationScreen from './src/screens/FaceVerificationScreen';
import FingerprintVerificationScreen from './src/screens/FingerprintVerificationScreen';
import DeclarationScreen from './src/screens/DeclarationScreen';
import KYCSuccessScreen from './src/screens/KYCSuccessScreen';
import MPINScreen from './src/screens/MPINScreen';
import AadhaarUploadScreen from './src/screens/verification/AadhaarUploadScreen';

import { LanguageProvider } from './src/context/LanguageContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';


const Stack = createStackNavigator();

const Navigation = () => {
  console.log('App is rendering navigation...');
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={user ? "PersonalDetails" : "Welcome"}
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#F8FAFC' }
        }}
      >
        {!user ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="KYCStart" component={KYCStartScreen} />
            <Stack.Screen name="PersonalDetails" component={PersonalDetailsScreen} />
            <Stack.Screen name="AddressDetails" component={AddressDetailsScreen} />
            <Stack.Screen name="KYCMethodSelection" component={KYCMethodSelectionScreen} />
            <Stack.Screen name="AadhaarVerification" component={AadhaarVerificationScreen} />
            <Stack.Screen name="AadhaarUpload" component={AadhaarUploadScreen} />
            <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
            <Stack.Screen name="DocumentUpload" component={DocumentUploadScreen} />
            <Stack.Screen name="FinancialDetails" component={FinancialDetailsScreen} />
            <Stack.Screen name="FaceVerification" component={FaceVerificationScreen} />
            <Stack.Screen name="FingerprintVerification" component={FingerprintVerificationScreen} />
            <Stack.Screen name="MPIN" component={MPINScreen} />
            <Stack.Screen name="Declaration" component={DeclarationScreen} />
            <Stack.Screen name="KYCSuccess" component={KYCSuccessScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <LanguageProvider>
          <Navigation />
        </LanguageProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
