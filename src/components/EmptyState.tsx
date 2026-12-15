import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function EmptyState({ emoji, title, message }: { emoji: string; title: string; message: string }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.msg}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 },
  emoji: { fontSize: 56, marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '800', color: '#2D2A4A', marginBottom: 6, textAlign: 'center' },
  msg: { fontSize: 15, color: '#6F6C8F', textAlign: 'center', lineHeight: 22 },
});
