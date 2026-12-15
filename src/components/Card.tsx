import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  color?: string;
  padding?: number;
}

export function Card({ children, style, color, padding = 16 }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: color || colors.card, borderColor: colors.border, padding }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
});
