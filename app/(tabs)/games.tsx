import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { useTheme } from '@/contexts/ThemeContext';

const GAMES = [
  { id: 'word-match', emoji: '🧩', title: 'Word Match', desc: 'Match words with pictures', color: '#FFEDE6' },
  { id: 'listen-choose', emoji: '👂', title: 'Listen & Choose', desc: 'Hear a word and pick the right picture', color: '#E8F4FF' },
  { id: 'picture-name', emoji: '🖼️', title: 'Picture Naming', desc: 'Name what you see', color: '#EAFBEA' },
  { id: 'fill-blank', emoji: '✏️', title: 'Fill in the Blank', desc: 'Complete simple sentences', color: '#FFF6D6' },
  { id: 'word-puzzle', emoji: '🔤', title: 'Word Puzzle', desc: 'Put letters in order', color: '#F1ECFF' },
  { id: 'translation', emoji: '🌍', title: 'Translation Challenge', desc: 'Match words across languages', color: '#FFE8F1' },
];

export default function GamesScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 16, paddingBottom: 30 }}>
        <Text style={[styles.title, { color: colors.text }]}>Play & Learn</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>Fun games that help you practice words and listening.</Text>

        <SectionTitle title="Games" subtitle="Earn stars when you play!" />
        {GAMES.map((g) => (
          <TouchableOpacity key={g.id} onPress={() => router.push(`/game/${g.id}`)} activeOpacity={0.85}>
            <Card style={styles.card} color={g.color}>
              <Text style={styles.emoji}>{g.emoji}</Text>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.cardTitle}>{g.title}</Text>
                <Text style={styles.cardDesc}>{g.desc}</Text>
              </View>
              <View style={styles.play}>
                <Text style={{ color: '#fff', fontWeight: '900' }}>Play</Text>
              </View>
            </Card>
          </TouchableOpacity>
        ))}

        <SectionTitle title="More fun" />
        <TouchableOpacity onPress={() => router.push('/story')} activeOpacity={0.85}>
          <Card style={styles.card} color="#E8F4FF">
            <Text style={styles.emoji}>📖</Text>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.cardTitle}>AI Storytelling</Text>
              <Text style={styles.cardDesc}>Create a story with your AI tutor and learn new words.</Text>
            </View>
            <View style={[styles.play, { backgroundColor: '#5BC0EB' }]}>
              <Text style={{ color: '#fff', fontWeight: '900' }}>Go</Text>
            </View>
          </Card>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', marginTop: 8 },
  sub: { fontSize: 14, marginTop: 4, fontWeight: '600', lineHeight: 20 },
  card: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  emoji: { fontSize: 38 },
  cardTitle: { fontSize: 17, fontWeight: '900', color: '#2D2A4A' },
  cardDesc: { fontSize: 13, color: '#6F6C8F', marginTop: 4, lineHeight: 18 },
  play: { backgroundColor: '#6C63FF', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14 },
});
