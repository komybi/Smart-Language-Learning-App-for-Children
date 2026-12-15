import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/SectionTitle';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { getLessonsForLanguage } from '@/data/lessons';
import { LANGUAGES } from '@/constants/languages';
import { LessonLevel } from '@/types';

const LEVELS: { key: LessonLevel; label: string; emoji: string }[] = [
  { key: 'beginner', label: 'Beginner', emoji: '🌱' },
  { key: 'intermediate', label: 'Intermediate', emoji: '🌟' },
  { key: 'advanced', label: 'Advanced', emoji: '🚀' },
];

export default function LearnScreen() {
  const { colors } = useTheme();
  const { activeChild } = useChild();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [level, setLevel] = useState<LessonLevel>('beginner');
  const langCode = activeChild?.preferred_language || 'en';
  const lang = LANGUAGES.find((l) => l.code === langCode)!;
  const lessons = useMemo(() => getLessonsForLanguage(langCode).filter((l) => l.level === level), [langCode, level]);
  const allLessons = useMemo(() => getLessonsForLanguage(langCode), [langCode]);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 16, paddingBottom: 30 }}>
        <Text style={[styles.title, { color: colors.text }]}>Learn {lang.name}</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>{lang.flag} {lang.nativeName} • Pick a lesson and practice</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 14 }}>
          {LEVELS.map((l) => {
            const sel = l.key === level;
            return (
              <TouchableOpacity
                key={l.key}
                onPress={() => setLevel(l.key)}
                style={[styles.levelChip, { backgroundColor: sel ? colors.primary : colors.surface, borderColor: sel ? colors.primary : colors.border }]}
              >
                <Text style={{ fontSize: 16, marginRight: 6 }}>{l.emoji}</Text>
                <Text style={{ color: sel ? '#fff' : colors.text, fontWeight: '800' }}>{l.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <SectionTitle title="Lessons" subtitle={lessons.length ? `${lessons.length} lesson(s) available` : 'More lessons coming soon'} />
        {lessons.length === 0 ? (
          <Card>
            <Text style={{ fontSize: 40, textAlign: 'center', marginBottom: 8 }}>🌟</Text>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18, textAlign: 'center' }}>Coming soon!</Text>
            <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 6, lineHeight: 20 }}>
              More {level} lessons are on the way. Try Beginner lessons or practice with the AI tutor.
            </Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/talk')} style={{ marginTop: 14, alignSelf: 'center' }}>
              <Text style={{ color: colors.primary, fontWeight: '800' }}>Practice with AI tutor →</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          lessons.map((lesson) => (
            <TouchableOpacity key={lesson.id} onPress={() => router.push(`/lesson/${lesson.id}`)} activeOpacity={0.85}>
              <Card style={styles.lessonCard}>
                <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
                  <Text style={{ fontSize: 30 }}>{lesson.icon}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={[styles.lessonTitle, { color: colors.text }]}>{lesson.title}</Text>
                  <Text style={[styles.lessonDesc, { color: colors.textMuted }]}>{lesson.description}</Text>
                  <Text style={{ color: colors.primary, fontWeight: '700', marginTop: 6, fontSize: 12 }}>
                    {lesson.content.vocabulary.length} words • {lesson.content.quiz.length} quiz questions
                  </Text>
                </View>
                <Text style={{ color: colors.textMuted, fontSize: 22 }}>›</Text>
              </Card>
            </TouchableOpacity>
          ))
        )}

        <SectionTitle title="Practice" subtitle="Build confidence" />
        <TouchableOpacity onPress={() => router.push('/lesson/pronunciation')} activeOpacity={0.85}>
          <Card style={styles.practiceCard} color="#FFF1F3">
            <Text style={{ fontSize: 34 }}>🗣️</Text>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ fontSize: 17, fontWeight: '900', color: '#2D2A4A' }}>Pronunciation Practice</Text>
              <Text style={{ color: '#6F6C8F', marginTop: 4, lineHeight: 20 }}>Listen, repeat, and get friendly feedback.</Text>
            </View>
          </Card>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/story')} activeOpacity={0.85}>
          <Card style={styles.practiceCard} color="#EEF6FF">
            <Text style={{ fontSize: 34 }}>📖</Text>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ fontSize: 17, fontWeight: '900', color: '#2D2A4A' }}>AI Story Time</Text>
              <Text style={{ color: '#6F6C8F', marginTop: 4, lineHeight: 20 }}>Listen to fun stories and learn new words.</Text>
            </View>
          </Card>
        </TouchableOpacity>

        {allLessons.length > 0 && (
          <>
            <SectionTitle title={`All lessons in ${lang.name}`}} />
            <View style={styles.miniGrid}>
              {allLessons.map((l) => (
                <TouchableOpacity key={l.id} style={[styles.mini, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => router.push(`/lesson/${l.id}`)}>
                  <Text style={{ fontSize: 26 }}>{l.icon}</Text>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12, marginTop: 6, textAlign: 'center' }} numberOfLines={2}>{l.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', marginTop: 8 },
  sub: { fontSize: 14, marginTop: 4, fontWeight: '600' },
  levelChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1, marginRight: 10 },
  lessonCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, padding: 14 },
  iconBox: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  lessonTitle: { fontSize: 17, fontWeight: '900' },
  lessonDesc: { fontSize: 13, marginTop: 4, lineHeight: 18 },
  practiceCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  miniGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  mini: { width: '31%', paddingVertical: 16, borderRadius: 16, alignItems: 'center', borderWidth: 1, paddingHorizontal: 6 },
});

