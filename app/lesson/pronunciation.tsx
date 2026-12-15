import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Audio } from 'expo-av';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { getLessonsForLanguage } from '@/data/lessons';
import { speakText, startRecording, stopRecording, transcribeAudio } from '@/services/speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim();
}

export default function PronunciationPractice() {
  const { colors } = useTheme();
  const { activeChild } = useChild();
  const lang = activeChild?.preferred_language || 'en';
  const words = useMemo(() => {
    const items = getLessonsForLanguage(lang).flatMap((l) => l.content.vocabulary);
    return items.length ? items : [];
  }, [lang]);

  const [index, setIndex] = useState(0);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const word = words[index % Math.max(1, words.length)];

  const next = () => {
    setFeedback(null);
    setHeard(null);
    setIndex((i) => (i + 1) % Math.max(1, words.length));
  };

  const onRecord = async () => {
    if (!word) return;
    if (listening && recording) {
      try {
        setListening(false);
        setBusy(true);
        const uri = await stopRecording(recording);
        setRecording(null);
        const res = await transcribeAudio(uri, lang);
        const said = (res.text || '').trim();
        setHeard(said);
        const target = normalize(word.audio_text || word.word);
        const got = normalize(said);
        if (!got) {
          setFeedback("I couldn't hear clearly. That's okay! Let's try again together.");
        } else if (got === target || got.includes(target) || target.includes(got)) {
          setFeedback(`Beautiful! You said "${said}". That sounded great! 🌟`);
          await bumpStar(activeChild?.id);
        } else {
          setFeedback(`Good try! I heard "${said}". Let's listen to "${word.word}" and try again. You're learning!`);
        }
      } catch (e: any) {
        setFeedback(
          "Voice checking needs the backend server right now. You can still practice: listen, say the word out loud, then tap Next."
        );
      } finally {
        setBusy(false);
      }
      return;
    }

    try {
      setFeedback(null);
      setHeard(null);
      const rec = await startRecording();
      setRecording(rec);
      setListening(true);
    } catch (e: any) {
      Alert.alert('Microphone', e?.message || 'Microphone permission is needed.');
    }
  };

  if (!word) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={{ fontSize: 40 }}>🗣️</Text>
          <Text style={{ color: colors.text, marginTop: 10, fontSize: 18, fontWeight: '800' }}>No words to practice yet.</Text>
          <PrimaryButton title="Go back" onPress={() => router.back()} style={{ marginTop: 16 }} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Pronunciation Practice</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>Listen, then say the word. It's okay to try more than once!</Text>

        <Card style={{ alignItems: 'center', paddingVertical: 28, marginTop: 16 }}>
          <Text style={{ fontSize: 72, marginBottom: 10 }}>{word.image_emoji}</Text>
          <Text style={{ fontSize: 36, fontWeight: '900', color: colors.text, textAlign: 'center' }}>{word.word}</Text>
          {word.translation_en && lang !== 'en' ? (
            <Text style={{ color: colors.textMuted, marginTop: 8, fontSize: 16 }}>{word.translation_en}</Text>
          ) : null}

          <TouchableOpacity
            onPress={() => speakText(word.audio_text || word.word, lang)}
            style={[styles.listenBtn, { backgroundColor: colors.primarySoft }]}
          >
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>🔊 Listen to it</Text>
          </TouchableOpacity>
        </Card>

        <View style={{ alignItems: 'center', marginTop: 20 }}>
          <TouchableOpacity
            onPress={onRecord}
            disabled={busy}
            style={[styles.mic, { backgroundColor: listening ? colors.danger : colors.primary, opacity: busy ? 0.7 : 1 }]}
          >
            <Text style={{ fontSize: 34 }}>{listening ? '⏹️' : '🎤'}</Text>
          </TouchableOpacity>
          <Text style={{ color: colors.textMuted, marginTop: 10, fontWeight: '600' }}>
            {busy ? 'Checking...' : listening ? 'Tap to stop' : 'Tap to say it'}
          </Text>
        </View>

        {heard ? (
          <Card style={{ marginTop: 18 }}>
            <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '700' }}>I HEARD</Text>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginTop: 4 }}>{heard}</Text>
          </Card>
        ) : null}

        {feedback ? (
          <Card style={{ marginTop: 12, backgroundColor: '#F3FFF5', borderColor: '#CFEED6' }}>
            <Text style={{ color: '#2D5A34', fontSize: 16, lineHeight: 22, fontWeight: '600' }}>{feedback}</Text>
          </Card>
        ) : null}

        <View style={{ flexDirection: 'row', marginTop: 24, gap: 10 }}>
          <PrimaryButton title="Try again" onPress={() => { setFeedback(null); setHeard(null); }} variant="outline" style={{ flex: 1 }} />
          <PrimaryButton title="Next word" onPress={next} style={{ flex: 1 }} />
        </View>

        <Card style={{ marginTop: 18 }}>
          <Text style={{ color: colors.text, fontWeight: '800', marginBottom: 6 }}>Tip for grown-ups</Text>
          <Text style={{ color: colors.textMuted, lineHeight: 20 }}>
            Pronunciation feedback is friendly and approximate. For Amharic and Afaan Oromo, voice recognition depends on the backend speech provider you configure.
          </Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

async function bumpStar(childId?: string) {
  if (!childId) return;
  const key = `lt_progress_${childId}`;
  const raw = await AsyncStorage.getItem(key);
  const p = raw ? JSON.parse(raw) : { stars: 0, completedLessons: [], streak: 1, minutes: 0, badges: [], practiceCount: 0, gameWins: 0 };
  p.stars = (p.stars || 0) + 1;
  p.minutes = (p.minutes || 0) + 1;
  if (!p.badges.includes('pronunciation-hero')) p.badges.push('pronunciation-hero');
  await AsyncStorage.setItem(key, JSON.stringify(p));
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 30, fontWeight: '900' },
  sub: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  listenBtn: { marginTop: 18, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16 },
  mic: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
});
