import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { ProgressBar, StatPill } from '@/components/Progress';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { getLessonsForLanguage } from '@/data/lessons';
import { LANGUAGES } from '@/constants/languages';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Home() {
  const { colors } = useTheme();
  const { activeChild } = useChild();
  const [stats, setStats] = useState({ stars: 0, lessons: 0, streak: 1, minutes: 0 });

  useEffect(() => {
    (async () => {
      if (!activeChild) return;
      const raw = await AsyncStorage.getItem(`lt_progress_${activeChild.id}`);
      if (raw) {
        const p = JSON.parse(raw);
        setStats({
          stars: p.stars || 0,
          lessons: p.completedLessons?.length || 0,
          streak: p.streak || 1,
          minutes: p.minutes || 0,
        });
      }
    })();
  }, [activeChild?.id]);

  if (!activeChild) {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 50 }}>🧒</Text>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 12 }}>No profile selected</Text>
          <TouchableOpacity onPress={() => router.replace('/(auth)/profiles')} style={{ marginTop: 16 }}>
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>Choose a profile</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(tabs)/settings')} style={{ marginTop: 12 }}>
            <Text style={{ color: colors.textMuted, fontWeight: '700', fontSize: 14 }}>Settings</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const lang = LANGUAGES.find((l) => l.code === activeChild.preferred_language)!;
  const lessons = getLessonsForLanguage(activeChild.preferred_language);
  const goal = activeChild.daily_goal_minutes || 10;
  const goalProgress = Math.min(1, stats.minutes / goal);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 16, paddingBottom: 30 }}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.textMuted }]}>Hello, little learner!</Text>
            <Text style={[styles.name, { color: colors.text }]}>{activeChild.avatar} {activeChild.nickname}</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/settings')} style={[styles.settingsBtn, { backgroundColor: colors.primarySoft }]} accessibilityLabel="Settings">
            <Ionicons name="settings-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(auth)/profiles')} style={[styles.avatarBtn, { backgroundColor: colors.primarySoft, marginLeft: 10 }]}>
            <Text style={{ fontSize: 28 }}>{activeChild.avatar}</Text>
          </TouchableOpacity>
        </View>

        <Card color={colors.primary} style={{ marginBottom: 18, padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontWeight: '700', fontSize: 14 }}>TODAY'S FRIEND</Text>
              <Text style={{ color: '#fff', fontSize: 26, fontWeight: '900', marginTop: 4 }}>Let's talk in {lang.name}!</Text>
              <Text style={{ color: 'rgba(255,255,255,0.9)', marginTop: 6, fontSize: 14, lineHeight: 20 }}>
                Your AI tutor is ready to practice with you. {lang.greeting}
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/talk')}
                style={{ marginTop: 14, backgroundColor: '#fff', alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14 }}
              >
                <Text style={{ color: colors.primary, fontWeight: '900', fontSize: 15 }}>🎤 Start talking</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: 72, marginLeft: 8 }}>🦊</Text>
          </View>
        </Card>

        <View style={styles.statsRow}>
          <StatPill emoji="⭐" label="Stars" value={stats.stars} />
          <StatPill emoji="🔥" label="Streak" value={`${stats.streak}d`} />
          <StatPill emoji="📚" label="Lessons" value={stats.lessons} />
        </View>

        <Card style={{ marginTop: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>Daily goal</Text>
            <Text style={{ color: colors.primary, fontWeight: '800' }}>{stats.minutes}/{goal} min</Text>
          </View>
          <ProgressBar progress={goalProgress} />
          <Text style={{ color: colors.textMuted, marginTop: 8, fontSize: 13 }}>
            {goalProgress >= 1 ? 'Amazing! You reached your goal today! 🎉' : 'Keep going! A little practice every day makes you great.'}
          </Text>
        </Card>

        <SectionTitle title="Continue learning" subtitle={`${lang.flag} ${lang.name} lessons`} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -4 }}>
          {lessons.map((lesson) => (
            <TouchableOpacity key={lesson.id} onPress={() => router.push(`/lesson/${lesson.id}`)} activeOpacity={0.85} style={{ width: 200, marginHorizontal: 6 }}>
              <Card style={{ padding: 16 }}>
                <Text style={{ fontSize: 40, marginBottom: 10 }}>{lesson.icon}</Text>
                <Text style={{ color: colors.text, fontWeight: '900', fontSize: 16 }} numberOfLines={2}>{lesson.title}</Text>
                <Text style={{ color: colors.textMuted, marginTop: 4, fontSize: 13 }} numberOfLines={2}>{lesson.description}</Text>
                <View style={{ marginTop: 12, alignSelf: 'flex-start', backgroundColor: colors.primarySoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 }}>
                  <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>{lesson.level}</Text>
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <SectionTitle title="Quick actions" />
        <View style={styles.actions}>
          <ActionCard emoji="🗣️" title="Pronounce" color="#FFE8EC" onPress={() => router.push({ pathname: '/(tabs)/learn', params: { tab: 'pronounce' } })} />
          <ActionCard emoji="📖" title="Story time" color="#E8F4FF" onPress={() => router.push('/story')} />
          <ActionCard emoji="🎮" title="Play game" color="#EAFBEA" onPress={() => router.push('/(tabs)/games')} />
          <ActionCard emoji="🏆" title="My stars" color="#FFF6D6" onPress={() => router.push('/(tabs)/progress')} />
        </View>
      </ScrollView>
    </Screen>
  );
}

function ActionCard({ emoji, title, color, onPress }: { emoji: string; title: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.action, { backgroundColor: color }]} activeOpacity={0.85}>
      <Text style={{ fontSize: 30 }}>{emoji}</Text>
      <Text style={{ fontWeight: '800', color: '#2D2A4A', marginTop: 8, fontSize: 13 }}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 18, marginTop: 4 },
  greeting: { fontSize: 15, fontWeight: '600' },
  name: { fontSize: 28, fontWeight: '900', marginTop: 2 },
  avatarBtn: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  settingsBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', marginHorizontal: -4 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  action: { width: '48%', paddingVertical: 20, borderRadius: 20, alignItems: 'center', marginBottom: 12 },
});
