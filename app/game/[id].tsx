import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { getLessonsForLanguage } from '@/data/lessons';
import { speakText } from '@/services/speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

function shuffle<T>(arr: T[]) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const gameId = (id as string) || 'word-match';
  const { colors } = useTheme();
  const { activeChild } = useChild();
  const lang = activeChild?.preferred_language || 'en';

  const pool = useMemo(() => {
    const vocab = getLessonsForLanguage(lang).flatMap((l) => l.content.vocabulary);
    return shuffle(vocab).slice(0, 8);
  }, [lang, gameId]);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // word-puzzle state
  const [letters, setLetters] = useState<string[]>([]);
  const [built, setBuilt] = useState<string[]>([]);

  const rounds = useMemo(() => {
    if (gameId === 'translation') {
      return pool.slice(0, 5).map((v) => {
        const answer = lang === 'en' ? (v.translation_am || v.translation_om || v.word) : (v.translation_en || v.word);
        const wrong = shuffle(pool.filter((x) => x.id !== v.id))
          .slice(0, 3)
          .map((x) => (lang === 'en' ? (x.translation_am || x.translation_om || x.word) : (x.translation_en || x.word)));
        return { prompt: `What is "${v.word}" in ${lang === 'en' ? 'another language' : 'English'}?`, emoji: v.image_emoji, answer, options: shuffle([answer, ...wrong]), audio: v.audio_text || v.word, display: v.word };
      });
    }
    // default: picture/word choice
    return pool.slice(0, 5).map((v) => {
      const wrong = shuffle(pool.filter((x) => x.id !== v.id)).slice(0, 3).map((x) => x.word);
      return { prompt: gameId === 'listen-choose' ? 'Listen and pick the right word' : `Which one is "${v.word}"?`, emoji: v.image_emoji, answer: v.word, options: shuffle([v.word, ...wrong]), audio: v.audio_text || v.word, display: v.word };
    });
  }, [pool, gameId, lang]);

  useEffect(() => {
    if (gameId === 'word-puzzle') {
      const w = (rounds[round]?.display || 'cat').replace(/\s/g, '');
      const chars = Array.from(w);
      setLetters(shuffle(chars));
      setBuilt([]);
      setPicked(null);
      setMessage(null);
    }
  }, [round, gameId, rounds]);

  const current = rounds[round];

  const award = async (finalScore: number) => {
    if (!activeChild) return;
    const key = `lt_progress_${activeChild.id}`;
    const raw = await AsyncStorage.getItem(key);
    const p = raw ? JSON.parse(raw) : { stars: 0, completedLessons: [], streak: 1, minutes: 0, badges: [], practiceCount: 0, gameWins: 0 };
    const earned = Math.max(1, finalScore);
    p.stars = (p.stars || 0) + earned;
    p.minutes = (p.minutes || 0) + 3;
    p.gameWins = (p.gameWins || 0) + 1;
    if (!p.badges.includes('game-star')) p.badges.push('game-star');
    await AsyncStorage.setItem(key, JSON.stringify(p));
  };

  const nextRound = async (nextScore: number) => {
    if (round < rounds.length - 1) {
      setRound(round + 1);
      setPicked(null);
      setMessage(null);
    } else {
      setScore(nextScore);
      setDone(true);
      await award(nextScore);
    }
  };

  const onPick = async (option: string) => {
    if (picked) return;
    setPicked(option);
    const correct = option === current.answer;
    const nextScore = correct ? score + 1 : score;
    if (correct) setScore(nextScore);
    setMessage(correct ? 'Great job! ??' : `Nice try! The answer is "${current.answer}".`);
    setTimeout(() => nextRound(nextScore), 900);
  };

  const onLetterTap = (ch: string, idx: number) => {
    if (picked) return;
    const nextBuilt = [...built, ch];
    const nextLetters = letters.filter((_, i) => i !== idx);
    setBuilt(nextBuilt);
    setLetters(nextLetters);
    const target = Array.from((current?.display || '').replace(/\s/g, ''));
    if (nextBuilt.length === target.length) {
      const attempt = nextBuilt.join('');
      const answer = target.join('');
      const correct = attempt.toLowerCase() === answer.toLowerCase();
      setPicked(attempt);
      const nextScore = correct ? score + 1 : score;
      if (correct) setScore(nextScore);
      setMessage(correct ? 'You built the word! ??' : `Almost! The word is "${answer}".`);
      setTimeout(() => nextRound(nextScore), 1000);
    }
  };

  const titleMap: Record<string, string> = {
    'word-match': 'Word Match',
    'listen-choose': 'Listen & Choose',
    'picture-name': 'Picture Naming',
    'fill-blank': 'Fill in the Blank',
    'word-puzzle': 'Word Puzzle',
    'translation': 'Translation Challenge',
  };

  if (!current) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={{ fontSize: 40 }}>??</Text>
          <Text style={{ color: colors.text, marginTop: 10, fontWeight: '800' }}>Not enough words yet. Try another language lesson first.</Text>
          <PrimaryButton title="Go back" onPress={() => router.back()} style={{ marginTop: 16 }} />
        </View>
      </Screen>
    );
  }

  if (done) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={{ fontSize: 72 }}>??</Text>
          <Text style={[styles.title, { color: colors.text, marginTop: 10 }]}>Game Over!</Text>
          <Text style={{ color: colors.textMuted, fontSize: 18, marginTop: 8, textAlign: 'center' }}>
            You got {score} out of {rounds.length} right.
          </Text>
          <Text style={{ fontSize: 24, marginTop: 10 }}>? +{Math.max(1, score)}</Text>
          <PrimaryButton title="Play again" onPress={() => { setRound(0); setScore(0); setPicked(null); setDone(false); setMessage(null); }} style={{ marginTop: 24, alignSelf: 'stretch' }} />
          <PrimaryButton title="Back to games" onPress={() => router.back()} variant="outline" style={{ marginTop: 10, alignSelf: 'stretch' }} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>? Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>{titleMap[gameId] || 'Game'}</Text>
        <Text style={{ color: colors.textMuted, marginTop: 4 }}>Round {round + 1} of {rounds.length} ? Score: {score}</Text>

        <Card style={{ alignItems: 'center', paddingVertical: 28, marginTop: 16 }}>
          <Text style={{ fontSize: 72, marginBottom: 10 }}>{current.emoji}</Text>
          <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text, textAlign: 'center' }}>{current.prompt}</Text>
          {(gameId === 'listen-choose' || gameId === 'word-match') && (
            <TouchableOpacity onPress={() => speakText(current.audio, lang)} style={[styles.listenBtn, { backgroundColor: colors.primarySoft }]}>
              <Text style={{ color: colors.primary, fontWeight: '800' }}>?? Hear word</Text>
            </TouchableOpacity>
          )}
        </Card>

        {gameId === 'word-puzzle' ? (
          <View style={{ marginTop: 18 }}>
            <Text style={{ color: colors.textMuted, marginBottom: 8, fontWeight: '700' }}>Build the word:</Text>
            <View style={styles.letterRow}>
              {built.map((ch, i) => (
                <View key={`b-${i}`} style={[styles.letterBox, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
                  <Text style={[styles.letter, { color: colors.primary }]}>{ch}</Text>
                </View>
              ))}
              {Array.from({ length: Math.max(0, Array.from((current.display || '').replace(/\s/g, '')).length - built.length) }).map((_, i) => (
                <View key={`e-${i}`} style={[styles.letterBox, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                  <Text style={[styles.letter, { color: colors.textMuted }]}>_</Text>
                </View>
              ))}
            </View>
            <Text style={{ color: colors.textMuted, marginVertical: 10, fontWeight: '700' }}>Tap letters:</Text>
            <View style={styles.letterRow}>
              {letters.map((ch, i) => (
                <TouchableOpacity key={`l-${i}-${ch}`} onPress={() => onLetterTap(ch, i)} style={[styles.letterBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Text style={[styles.letter, { color: colors.text }]}>{ch}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity onPress={() => { const w = Array.from((current.display || '').replace(/\s/g, '')); setLetters(shuffle(w)); setBuilt([]); setPicked(null); setMessage(null); }} style={{ marginTop: 10 }}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Reset letters</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ marginTop: 18 }}>
            {current.options.map((opt) => {
              const show = !!picked;
              const isAnswer = opt === current.answer;
              const isPicked = opt === picked;
              const bg = show && isAnswer ? '#EAFBEA' : show && isPicked && !isAnswer ? '#FFECEC' : colors.surface;
              const border = show && isAnswer ? '#4CD964' : show && isPicked && !isAnswer ? '#FF6B6B' : colors.border;
              return (
                <TouchableOpacity key={opt} onPress={() => onPick(opt)} style={[styles.option, { backgroundColor: bg, borderColor: border }]}>
                  <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {message ? <Text style={{ textAlign: 'center', marginTop: 14, fontSize: 16, fontWeight: '800', color: colors.text }}>{message}</Text> : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 30, fontWeight: '900' },
  listenBtn: { marginTop: 16, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14 },
  option: { padding: 16, borderRadius: 16, borderWidth: 2, marginBottom: 10 },
  letterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  letterBox: { width: 48, height: 52, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  letter: { fontSize: 22, fontWeight: '900' },
});
