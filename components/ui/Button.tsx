
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface ButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'primary' | 'outline' | 'ghost';
  fullWidth?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  onPress, 
  variant = 'primary', 
  fullWidth = false,
  disabled = false,
  style
}) => {
  
  const content = (
    <Text style={[
      styles.text, 
      variant === 'primary' && styles.textPrimary,
      variant === 'outline' && styles.textOutline,
      variant === 'ghost' && styles.textGhost,
      disabled && styles.textDisabled
    ]}>
      {children}
    </Text>
  );

  const containerStyle = [
    styles.base,
    fullWidth && styles.fullWidth,
    variant === 'outline' && styles.outline,
    variant === 'ghost' && styles.ghost,
    disabled && styles.disabled,
    style
  ];

  if (variant === 'primary' && !disabled) {
    return (
      <TouchableOpacity onPress={onPress} disabled={disabled} style={[styles.touchable, fullWidth && styles.fullWidth, style]}>
        <LinearGradient
          colors={['#FFE55C', '#D4B200']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.base, styles.primary]}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={containerStyle}>
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  base: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  primary: {
    // Gradient handled by component
  },
  outline: {
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: 'transparent',
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.5,
    backgroundColor: '#333',
    borderColor: '#333',
  },
  text: {
    fontWeight: 'bold',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textPrimary: {
    color: '#0B0B0B',
  },
  textOutline: {
    color: '#FFD700',
  },
  textGhost: {
    color: '#9CA3AF',
  },
  textDisabled: {
    color: '#6B7280',
  }
});
