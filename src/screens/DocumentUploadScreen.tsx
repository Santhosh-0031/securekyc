import React, { useState, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  Image,
  Dimensions
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { ScreenLayout } from '../components/ScreenLayout';
import { ThemedText } from '../components/ThemedText';
import ProgressHeader from '../components/ProgressHeader';

import { CameraView, useCameraPermissions } from 'expo-camera';
import * as DocumentPicker from 'expo-document-picker';

const { width } = Dimensions.get('window');

type Props = {
  navigation: StackNavigationProp<any, any>;
};

const DocumentUploadScreen = ({ navigation }: Props) => {
  const { t } = useLanguage();
  const [docType, setDocType] = useState('PAN Card');
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [activeSide, setActiveSide] = useState<'front' | 'back' | null>(null);
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  // Reset state on unmount or navigation
  React.useEffect(() => {
    return () => {
      setFrontImage(null);
      setBackImage(null);
    };
  }, []);
  
  const cameraRef = useRef<CameraView>(null);

  const docTypes = ['PAN Card', 'Voter ID', 'Driving License', 'Passport'];

  const showDocPicker = () => {
    Alert.alert('Select Document Type', '', docTypes.map(d => ({
      text: d,
      onPress: () => setDocType(d)
    })));
  };

  const openCamera = async (side: 'front' | 'back') => {
    setActiveSide(side);
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        Alert.alert('Permission Required', 'Camera permission is needed to capture document photos.');
        return;
      }
    }
    setIsCameraVisible(true);
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync();
        if (photo) {
          if (activeSide === 'front') setFrontImage(photo.uri);
          else setBackImage(photo.uri);
          setIsCameraVisible(false);
          setActiveSide(null);
        }
      } catch (e) {
        Alert.alert('Error', 'Failed to capture photo');
      }
    }
  };

  const pickDocument = async (side: 'front' | 'back') => {
    Alert.alert(
      'Upload Document',
      'Choose upload method',
      [
        { text: 'Camera', onPress: () => openCamera(side) },
        { 
          text: 'Gallery / PDF', 
          onPress: async () => {
            try {
              const result = await DocumentPicker.getDocumentAsync({
                type: ['image/*', 'application/pdf'],
              });
              
              if (!result.canceled && result.assets && result.assets.length > 0) {
                const uri = result.assets[0].uri;
                if (side === 'front') setFrontImage(uri);
                else setBackImage(uri);
              }
            } catch (err) {
              console.log(err);
            }
          } 
        },
        { text: t('common.cancel'), style: 'cancel' }
      ]
    );
  };

  const Footer = (
    <TouchableOpacity 
      style={[styles.button, (!frontImage || !backImage) && styles.buttonDisabled]}
      disabled={!frontImage || !backImage}
      onPress={() => navigation.navigate('FinancialDetails')}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={(!frontImage || !backImage) ? ['#CBD5E1', '#94A3B8'] : GRADIENTS.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientButton}
      >
        <ThemedText variant="h3" color={COLORS.white} style={styles.buttonText}>{t('common.continue')}</ThemedText>
        <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
      </LinearGradient>
    </TouchableOpacity>
  );

  if (isCameraVisible) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView style={StyleSheet.absoluteFill} ref={cameraRef} />
        <View style={styles.cameraOverlay}>
          <View style={styles.topMask} />
          <View style={styles.middleRow}>
            <View style={styles.sideMask} />
            <View style={styles.guideFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
              <ThemedText variant="h3" color={COLORS.white} align="center" style={styles.guideTextOverlay}>
                {t('docs.cameraAlign')}
              </ThemedText>
            </View>
            <View style={styles.sideMask} />
          </View>
          <View style={styles.bottomMask}>
            <View style={styles.cameraControls}>
              <TouchableOpacity onPress={() => setIsCameraVisible(false)} style={styles.cameraCancel}>
                <ThemedText variant="h3" color={COLORS.white}>{t('common.cancel')}</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity onPress={takePicture} style={styles.captureBtn}>
                <View style={styles.captureBtnInner} />
              </TouchableOpacity>
              <View style={{ width: 60 }} />
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <ScreenLayout 
      title={t('declaration.documents')} 
      footer={Footer}
      contentContainerStyle={styles.scrollContent}
    >
      <ProgressHeader currentStep={7} totalSteps={12} title={t('declaration.documents')} />
      
      <View style={styles.header}>
        <ThemedText variant="h1">{t('docs.title')}</ThemedText>
        <ThemedText variant="body" color={COLORS.textLight}>{t('docs.subtitle')}</ThemedText>
      </View>

      <View style={styles.inputGroup}>
        <ThemedText variant="label" style={styles.label}>{t('docs.idType')}</ThemedText>
        <TouchableOpacity style={styles.pickerTrigger} onPress={showDocPicker} activeOpacity={0.7}>
          <ThemedText variant="h3">{docType}</ThemedText>
          <Ionicons name="chevron-down" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.uploadRow}>
        <TouchableOpacity 
          activeOpacity={0.8}
          style={[styles.uploadBox, frontImage && styles.uploadBoxSuccess]} 
          onPress={() => pickDocument('front')}
        >
          {frontImage ? (
            <View style={styles.previewContainer}>
              <Image 
                source={{ uri: frontImage }} 
                style={styles.previewImage} 
                resizeMode="cover"
              />
              <View style={styles.previewCheck}>
                <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
              </View>
            </View>
          ) : (
            <>
              <View style={styles.cameraIconBg}>
                <Ionicons name="camera" size={32} color={COLORS.primary} />
              </View>
              <ThemedText variant="h3" align="center">{t('docs.uploadFront')}</ThemedText>
              <ThemedText variant="caption" color={COLORS.textLight} align="center">{t('docs.uploadSub')}</ThemedText>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          activeOpacity={0.8}
          style={[styles.uploadBox, backImage && styles.uploadBoxSuccess]} 
          onPress={() => pickDocument('back')}
        >
          {backImage ? (
            <View style={styles.previewContainer}>
              <Image 
                source={{ uri: backImage }} 
                style={styles.previewImage} 
                resizeMode="cover"
              />
              <View style={styles.previewCheck}>
                <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
              </View>
            </View>
          ) : (
            <>
              <View style={styles.cameraIconBg}>
                <Ionicons name="camera" size={32} color={COLORS.primary} />
              </View>
              <ThemedText variant="h3" align="center">{t('docs.uploadBack')}</ThemedText>
              <ThemedText variant="caption" color={COLORS.textLight} align="center">{t('docs.uploadSub')}</ThemedText>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.guideCard}>
        <ThemedText variant="h3" style={styles.guideTitle}>{t('docs.guideTitle')}</ThemedText>
        <View style={styles.guideItem}>
          <Ionicons name="checkmark-circle" size={18} color={COLORS.success} style={styles.guideIcon} />
          <ThemedText variant="body" color={COLORS.textLight} style={styles.guideText}>{t('docs.guide1')}</ThemedText>
        </View>
        <View style={styles.guideItem}>
          <Ionicons name="checkmark-circle" size={18} color={COLORS.success} style={styles.guideIcon} />
          <ThemedText variant="body" color={COLORS.textLight} style={styles.guideText}>{t('docs.guide2')}</ThemedText>
        </View>
        <View style={styles.guideItem}>
          <Ionicons name="checkmark-circle" size={18} color={COLORS.success} style={styles.guideIcon} />
          <ThemedText variant="body" color={COLORS.textLight} style={styles.guideText}>{t('docs.guide3')}</ThemedText>
        </View>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.xl,
    marginTop: SPACING.md,
  },
  inputGroup: {
    marginBottom: SPACING.xl,
    width: '100%',
  },
  label: {
    marginBottom: SPACING.xs,
  },
  pickerTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    ...SHADOWS.soft,
  },
  uploadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
    width: '100%',
  },
  uploadBox: {
    width: "48%", // Use percentage for better grid stability
    height: 140,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: 'rgba(0, 85, 255, 0.15)',
    borderStyle: 'dashed',
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
    overflow: 'hidden',
    ...SHADOWS.soft,
  },
  uploadBoxSuccess: {
    borderColor: COLORS.success,
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    borderStyle: 'solid',
  },
  previewContainer: {
    width: '100%',
    height: '100%',
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.white,
    borderRadius: 12,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
  },
  topMask: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  middleRow: {
    height: width * 0.6,
    flexDirection: 'row',
  },
  sideMask: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  guideFrame: {
    width: width * 0.85,
    height: width * 0.6,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: COLORS.secondary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  guideTextOverlay: {
    position: 'absolute',
    bottom: -40,
    width: '100%',
  },
  bottomMask: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 40,
  },
  captureBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureBtnInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.white,
  },
  cameraCancel: {
    width: 80,
  },
  cameraIconBg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(0, 85, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  guideCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.medium,
  },
  guideTitle: {
    marginBottom: SPACING.md,
  },
  guideItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
    width: '100%',
  },
  guideIcon: {
    marginTop: 2,
  },
  guideText: {
    marginLeft: 12,
    flex: 1,
  },
  button: {
    width: '100%',
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  buttonDisabled: {
    opacity: 0.7,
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
  scrollContent: {
    paddingBottom: 160,
  }
});

export default DocumentUploadScreen;

