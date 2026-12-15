import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';

export function Screen({ children, style, scroll = false }: { children: React.ReactNode; style?: ViewStyle; scroll?: boolean }) {
  const { colors, theme } = useTheme();
  const gradient = theme === 'dark' ? ['#1A1830', '#221F45'] : ['#FFF9F0', '#FFF1E6'];
  return (
    <LinearGradient colors={gradient as [string, string]} style={styles.flex}>
      <SafeAreaView style={[styles.flex, style]} edges={['top', 'left', 'right']}>
        <View style={styles.inner}>{children}</View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 20 },
});
