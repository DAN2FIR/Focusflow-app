
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  goldBorder?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, style, goldBorder = false }) => {
  return (
    <View style={[
      styles.card, 
      goldBorder && styles.goldBorder,
      style
    ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A1A1A', // bg-dark-800
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#333333', // border-dark-700
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
  goldBorder: {
    borderColor: 'rgba(255, 215, 0, 0.5)', // gold-500/50
    shadowColor: '#FFD700',
    shadowOpacity: 0.1,
    shadowRadius: 15,
  }
});
