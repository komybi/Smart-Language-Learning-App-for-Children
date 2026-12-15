import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Card } from '@/components/Card';
import { useTheme } from '@/contexts/ThemeContext';

export default function Welcome() {
  const { colors } = useTheme();
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.mascot}>🦊</Text>
          <Text style={[styles.title, { color: colors.text }]}>Meet your AI language friend!</Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            LittleTalk AI helps children learn to speak English, Amharic, and Afaan Oromo through fun conversations, games, and stories.
          </Text>
        </View>

        <Card style={{ marginBottom: 14 }}>
          <Feature emoji="🎤" title="Talk with AI" text="Practice speaking with a friendly tutor who listens and helps you." colors={colors} />
          <Feature emoji="📚" title="Fun Lessons" text="Learn words, numbers, animals, and everyday phrases." colors={colors} />
          <Feature emoji="🎮" title="Play & Learn" text="Games, stories, and rewards make learning exciting." colors={colors} />
          <Feature emoji="🛡️" title="Safe for Kids" text="Built for children with parent controls and age-appropriate content." colors={colors} last />
        </Card>

        <PrimaryButton title="Get Started" onPress={() => router.push('/(auth)/parent-auth')} style={{ marginTop: 8 }} />
        <PrimaryButton
          title="I already have an account"
          onPress={() => router.push('/(auth)/parent-auth?mode=login')}
          variant="outline"
          style={{ marginTop: 12, marginBottom: 30 }}
        />
      </ScrollView>
    </Screen>
  );
}

function Feature({ emoji, title, text, colors, last }: { emoji: string; title: string; text: string; colors: any; last?: boolean }) {
  return (
    <View style={[styles.feature, !last && { borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 14, marginBottom: 14 }]}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.featureTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.featureText, { color: colors.textMuted }]}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: 20 },
  hero: { alignItems: 'center', paddingVertical: 20 },
  mascot: { fontSize: 90, marginBottom: 10 },
  title: { fontSize: 30, fontWeight: '900', textAlign: 'center', marginBottom: 10 },
  sub: { fontSize: 16, textAlign: 'center', lineHeight: 24, paddingHorizontal: 10 },
  feature: { flexDirection: 'row', alignItems: 'flex-start' },
  featureEmoji: { fontSize: 30, marginRight: 14, marginTop: 2 },
  featureTitle: { fontSize: 17, fontWeight: '800', marginBottom: 4 },
  featureText: { fontSize: 14, lineHeight: 20 },
});
