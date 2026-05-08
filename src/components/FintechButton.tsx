import React from 'react';
import { 
  TouchableOpacity, 
  StyleSheet, 
  ViewStyle, 
  TextStyle, 
  ActivityIndicator,
  Animated,
  Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from '../theme';
import { ThemedText } from './ThemedText';

interface FintechButtonProps {
  onPress: () => void;
  title: string;
  icon?: any;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  iconPosition?: 'left' | 'right';
}

export const FintechButton: React.FC<FintechButtonProps> = ({
  onPress,
  title,
  icon,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  iconPosition = 'right'
}) => {
  const scale = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator color={variant === 'outline' ? COLORS.primary : COLORS.white} />;
    }

    return (
      <React.Fragment>
        {icon && iconPosition === 'left' && (
          <Ionicons name={icon} size={20} color={variant === 'outline' ? COLORS.primary : COLORS.white} style={{ marginRight: 8 }} />
        )}
        <ThemedText 
          variant="h3" 
          weight="700" 
          color={variant === 'outline' || variant === 'ghost' ? COLORS.primary : COLORS.white}
          style={[styles.text, textStyle]}
        >
          {title}
        </ThemedText>
        {icon && iconPosition === 'right' && (
          <Ionicons name={icon} size={20} color={variant === 'outline' ? COLORS.primary : COLORS.white} style={{ marginLeft: 8 }} />
        )}
      </React.Fragment>
    );
  };

  if (variant === 'primary') {
    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          style={[styles.button, styles.shadow, style, (disabled || loading) && styles.disabled]}
        >
          <LinearGradient
            colors={disabled ? ['#E2E8F0', '#CBD5E1'] : GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          >
            {renderContent()}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[
          styles.button,
          variant === 'outline' && styles.outline,
          variant === 'ghost' && styles.ghost,
          style,
          (disabled || loading) && styles.disabled
        ]}
      >
        {renderContent()}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  outline: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: 'transparent',
    flexDirection: 'row',
  },
  ghost: {
    backgroundColor: 'transparent',
    flexDirection: 'row',
  },
  text: {
    letterSpacing: 0.5,
  },
  shadow: {
    ...SHADOWS.button,
  },
  disabled: {
    opacity: 0.6,
  },
});
