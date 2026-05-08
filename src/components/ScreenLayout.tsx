import React from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from './ThemedText';

interface ScreenLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  style?: any;
  headerStyle?: any;
  titleStyle?: any;
  iconColor?: string;
  contentContainerStyle?: any;
  keyboardOffset?: number;
}

export const ScreenLayout: React.FC<ScreenLayoutProps> = ({
  children,
  title,
  showBack = true,
  onBack,
  headerLeft,
  headerRight,
  footer,
  style,
  headerStyle,
  titleStyle,
  iconColor,
  contentContainerStyle,
  keyboardOffset = 0,
}) => {
  const navigation = useNavigation();
  const scrollViewRef = React.useRef<ScrollView>(null);

  return (
    <SafeAreaView 
      edges={['top', 'left', 'right']} 
      style={[styles.safeArea, style]}
    >
      <StatusBar 
        barStyle="dark-content"
        backgroundColor={COLORS.background} 
      />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flexOne}
        keyboardVerticalOffset={Platform.OS === 'ios' ? keyboardOffset : keyboardOffset + 20}
      >
        {/* Fixed Header */}
        <View style={[styles.header, headerStyle]}>
          <View style={styles.headerLeft}>
            {headerLeft}
            {showBack && !headerLeft && (
              <TouchableOpacity
                onPress={onBack || (() => navigation.goBack())}
                style={styles.backButton}
              >
                <Ionicons name="chevron-back" size={24} color={iconColor || COLORS.text} />
              </TouchableOpacity>
            )}
            {title && (
              <ThemedText variant="h3" style={titleStyle} numberOfLines={1}>
                {title}
              </ThemedText>
            )}
          </View>
          <View style={styles.headerRight}>{headerRight}</View>
        </View>

        {/* Scrollable Content */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.flexOne}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
          <View style={{ height: SPACING.xl }} />
        </ScrollView>

        {/* Fixed Footer */}
        {footer && (
          <SafeAreaView edges={['bottom']} style={styles.footerWrapper}>
            <View style={styles.footerInner}>
              {footer}
            </View>
          </SafeAreaView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flexOne: {
    flex: 1,
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: SPACING.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  footerWrapper: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.strong,
  },
  footerInner: {
    padding: SPACING.lg,
  },
});
