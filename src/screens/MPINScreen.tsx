import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  Platform, 
  Animated,
  Dimensions
} from 'react-native';
import { ScreenLayout } from '../components/ScreenLayout';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GRADIENTS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme';
import { useLanguage } from '../context/LanguageContext';

const { width } = Dimensions.get('window');

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const MPINScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const [mpin, setMpin] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');
  const [step, setStep] = useState(1); // 1: Setup, 2: Confirm
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const successScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleMpinPress = (digit: string) => {
    setError('');
    if (step === 1) {
      if (mpin.length < 4) {
        const newMpin = mpin + digit;
        setMpin(newMpin);
        if (newMpin.length === 4) {
          setTimeout(() => setStep(2), 300);
        }
      }
    } else {
      if (confirmMpin.length < 4) {
        const newConfirm = confirmMpin + digit;
        setConfirmMpin(newConfirm);
        if (newConfirm.length === 4) {
          if (newConfirm === mpin) {
            handleSuccess();
          } else {
            setTimeout(() => {
              setError(t('mpin.matchError'));
              setConfirmMpin('');
            }, 300);
          }
        }
      }
    }
  };

  const handleBackspace = () => {
    if (step === 1) {
      setMpin(mpin.slice(0, -1));
    } else {
      if (confirmMpin.length === 0) {
        setStep(1);
        setMpin(mpin.slice(0, -1));
      } else {
        setConfirmMpin(confirmMpin.slice(0, -1));
      }
    }
  };

  const handleSuccess = () => {
    setIsSuccess(true);
    Animated.spring(successScale, {
      toValue: 1,
      tension: 50,
      friction: 4,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      navigation.navigate('Declaration');
    }, 2000);
  };

  const renderDots = (value: string) => {
    return (
      <View style={styles.dotsContainer}>
        {[1, 2, 3, 4].map((i) => (
          <View 
            key={i} 
            style={[
              styles.dot, 
              value.length >= i && styles.dotActive,
              error && value.length === 4 && styles.dotError
            ]} 
          />
        ))}
      </View>
    );
  };

  if (isSuccess) {
    return (
      <ScreenLayout title={t('mpin.success')} showBack={false}>
        <View style={styles.successContainer}>
          <Animated.View style={[styles.successContent, { transform: [{ scale: successScale }] }]}>
            <View style={styles.successIconBg}>
              <Ionicons name="checkmark-circle" size={100} color={COLORS.success} />
            </View>
            <Text style={styles.successTitle}>{t('mpin.success')}</Text>
          </Animated.View>
        </View>
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout 
      title={step === 1 ? t('mpin.setup') : t('mpin.confirm')} 
      showBack={true}
      onBack={() => step === 2 ? setStep(1) : navigation.goBack()}
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.header}>
          <Text style={styles.title}>{step === 1 ? t('mpin.setup') : t('mpin.confirm')}</Text>
          <Text style={styles.subtitle}>
            {step === 1 ? t('mpin.enter4Digit') : t('mpin.reEnter')}
          </Text>
        </View>

        <View style={styles.inputSection}>
          {renderDots(step === 1 ? mpin : confirmMpin)}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        <View style={styles.keypad}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'back'].map((item, index) => (
            <TouchableOpacity 
              key={index}
              style={styles.key}
              onPress={() => item === 'back' ? handleBackspace() : item !== '' && handleMpinPress(item.toString())}
              disabled={item === ''}
            >
              {item === 'back' ? (
                <Ionicons name="backspace-outline" size={28} color={COLORS.text} />
              ) : (
                <Text style={styles.keyText}>{item}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  header: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  backBtn: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
  inputSection: {
    marginVertical: 60,
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginHorizontal: 15,
  },
  dotActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dotError: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.error + '20',
  },
  errorText: {
    color: COLORS.error,
    marginTop: 20,
    fontWeight: '600',
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  key: {
    width: '33%',
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyText: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContent: {
    alignItems: 'center',
  },
  successIconBg: {
    marginBottom: 30,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  }
});

export default MPINScreen;
