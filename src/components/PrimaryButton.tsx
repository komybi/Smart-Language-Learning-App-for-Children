import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, View } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'large' | 'medium' | 'small';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function PrimaryButton({ title, onPress, variant = 'primary', size = 'large', loading, disabled, icon, style }: Props) {
  const { colors } = useTheme();
  const height = size === 'large' ? 56 : size === 'medium' ? 48 : 40;
  const fontSize = size === 'large' ? 18 : size === 'medium' ? 16 : 14;
  const bg =
    variant === 'primary' ? colors.primary :
    variant === 'secondary' ? colors.secondary :
    'transparent';
  const textColor = variant === 'outline' || variant === 'ghost' ? colors.primary : '#FFFFFF';
  const borderColor = variant === 'outline' ? colors.primary : 'transparent';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[
        styles.btn,
        { backgroundColor: bg, height, borderColor, borderWidth: variant === 'outline' ? 2 : 0, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.row}>
          {icon ? <View style={{ marginRight: 8 }}>{icon}</View> : null}
          <Text style={[styles.text, { color: textColor, fontSize }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    minWidth: 120,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { fontWeight: '800', letterSpacing: 0.3 },
});
