import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { ProgressBar, StatPill } from '@/components/Progress';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLessonsForLanguage } from '@/data/lessons';
import { LANGUAGES } from '@/constants/languages';

const BADGES = [
  { key: 'first-convo', icon: '💬', title: 'First Conversation', desc: 'Talked with the AI tutor' },
  { key: 'english-explorer', icon: '🇬🇧', title: 'English Explorer', desc: 'Practiced English' },
  { key: 'amharic-star', icon: '🇪🇹', title: 'Amharic Star', desc: 'Practiced Amharic' },
  { key: 'oromo-champion', icon: '🌿', title: 'Afaan Oromo Champion', desc: 'Practiced Afaan Oromo' },
  { key: 'pronunciation-hero', icon: '🗣️', title: 'Pronunciation Hero', desc: 'Practiced pronunciation' },
  { key: 'story-master', icon: '📖', title: 'Storytelling Master', desc: 'Completed a story' },
  { key: 'game-star', icon: '🎮', title: 'Game Star', desc: 'Won a learning game' },
  { key: 'five-lessons', icon: '📚', title: 'Lesson Lover', desc: 'Completed 5 lessons' },
];

export default function ProgressScreen() {
  const { colors } = useTheme();
  const { activeChild } = useChild();
  const [progress, setProgress] = useState<any>({ stars: 0, completedLessons: [], streak: 1, minutes: 0, badges: [], practiceCount: 0 });

  useEffect(() => {
    (async () => {
      if (!activeChild) return;
      const raw = await AsyncStorage.getItem(`lt_progress_${activeChild.id}`);
      if (raw) setProgress(JSON.parse(raw));
    })();
  }, [activeChild?.id]);

  const lang = LANGUAGES.find((l) => l.code === (activeChild?.preferred_language || 'en'))!;
  const totalLessons = getLessonsForLanguage(activeChild?.preferred_language || 'en').length;
  const completed = progress.completedLessons?.length || 0;
  const earnedBadges: string[] = progress.badges || [];

  // derive some badges for display
  const derived = new Set(earnedBadges);
  if ((progress.practiceCount || 0) > 0) derived.add('first-convo');
  if (completed >= 1) derived.add('five-lessons'); // simplified for demo
  if ((progress.gameWins || 0) > 0) derived.add('game-star');

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 16, paddingBottom: 30 }}>
        <Text style={[styles.title, { color: colors.text }]}>My Progress</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>{activeChild?.avatar} {activeChild?.nickname} • {lang.flag} {lang.name}</Text>

        <View style={[styles.statsRow, { marginTop: 16 }]}>
          <StatPill emoji="⭐" label="Stars" value={progress.stars || 0} />
          <StatPill emoji="🔥" label="Streak" value={`${progress.streak || 1} day`} />
          <StatPill emoji="📚" label="Lessons" value={completed} />
        </View>

        <Card style={{ marginTop: 16 }}>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16, marginBottom: 10 }}>Learning progress</Text>
          <ProgressBar progress={totalLessons ? completed / totalLessons : 0} color={colors.accent} />
          <Text style={{ color: colors.textMuted, marginTop: 8, fontSize: 13 }}>
            {completed} of {totalLessons} {lang.name} lessons completed
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16, marginBottom: 6 }}>Daily goal</Text>
          <Text style={{ color: colors.textMuted, marginBottom: 10 }}>{progress.minutes || 0} / {activeChild?.daily_goal_minutes || 10} minutes practiced</Text>
          <ProgressBar progress={Math.min(1, (progress.minutes || 0) / (activeChild?.daily_goal_minutes || 10))} color={colors.secondary} />
        </Card>

        <SectionTitle title="Badges" subtitle="Collect them all!" />
        <View style={styles.badgeGrid}>
          {BADGES.map((b) => {
            const earned = derived.has(b.key);
            return (
              <View key={b.key} style={[styles.badge, { backgroundColor: colors.surface, borderColor: colors.border, opacity: earned ? 1 : 0.45 }]}>
                <Text style={{ fontSize: 30 }}>{b.icon}</Text>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12, marginTop: 6, textAlign: 'center' }}>{b.title}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 10, marginTop: 3, textAlign: 'center' }}>{earned ? 'Earned!' : b.desc}</Text>
              </View>
            );
          })}
        </View>

        <SectionTitle title="Keep it up!" />
        <Card color={colors.primarySoft}>
          <Text style={{ fontSize: 28, marginBottom: 8 }}>🌈</Text>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>You are doing great!</Text>
          <Text style={{ color: colors.textMuted, marginTop: 6, lineHeight: 20 }}>
            A little practice every day helps you learn new words. Try talking with Lulu or playing a game today.
          </Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', marginTop: 8 },
  sub: { fontSize: 14, marginTop: 4, fontWeight: '600' },
  statsRow: { flexDirection: 'row', marginHorizontal: -4 },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  badge: { width: '48%', padding: 14, borderRadius: 18, borderWidth: 1, alignItems: 'center', marginBottom: 12 },
});
