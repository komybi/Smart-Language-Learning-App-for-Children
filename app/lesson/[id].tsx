import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/Progress';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { getLessonById } from '@/data/lessons';
import { speakText, stopSpeaking } from '@/services/speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LessonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = getLessonById((id as string) || '');
  const { colors } = useTheme();
  const { activeChild } = useChild();
  const [step, setStep] = useState<'learn' | 'quiz' | 'done'>('learn');
  const [cardIndex, setCardIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);

  if (!lesson) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={{ fontSize: 50 }}>??</Text>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 12 }}>Lesson not found</Text>
          <PrimaryButton title="Go back" onPress={() => router.back()} style={{ marginTop: 16 }} />
        </View>
      </Screen>
    );
  }

  const vocab = lesson.content.vocabulary;
  const quiz = lesson.content.quiz;
  const currentCard = vocab[cardIndex];
  const currentQuiz = quiz[quizIndex];

  const onNextCard = () => {
    stopSpeaking();
    if (cardIndex < vocab.length - 1) setCardIndex(cardIndex + 1);
    else setStep('quiz');
  };
  const onPrevCard = () => {
    stopSpeaking();
    if (cardIndex > 0) setCardIndex(cardIndex - 1);
  };

  const onAnswer = (option: string) => {
    if (answered) return;
    setSelected(option);
    setAnswered(true);
    if (option === currentQuiz.answer) setScore((s) => s + 1);
  };

  const saveCompletion = async () => {
    if (!activeChild) return;
    const key = `lt_progress_${activeChild.id}`;
    const raw = await AsyncStorage.getItem(key);
    const p = raw ? JSON.parse(raw) : { stars: 0, completedLessons: [], streak: 1, minutes: 0, badges: [], practiceCount: 0, gameWins: 0 };
    if (!p.completedLessons.includes(lesson.id)) p.completedLessons.push(lesson.id);
    const earned = Math.max(1, Math.round((score / Math.max(1, quiz.length)) * 3));
    p.stars = (p.stars || 0) + earned;
    p.minutes = (p.minutes || 0) + 5;
    if (p.completedLessons.length >= 5 && !p.badges.includes('five-lessons')) p.badges.push('five-lessons');
    await AsyncStorage.setItem(key, JSON.stringify(p));
  };

  const onNextQuiz = async () => {
    if (quizIndex < quiz.length - 1) {
      setQuizIndex(quizIndex + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      await saveCompletion();
      setStep('done');
    }
  };

  const restart = () => {
    setStep('learn');
    setCardIndex(0);
    setQuizIndex(0);
    setSelected(null);
    setScore(0);
    setAnswered(false);
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }}>
        <TouchableOpacity onPress={() => { stopSpeaking(); router.back(); }} style={{ marginBottom: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>? Back</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 44, marginBottom: 6 }}>{lesson.icon}</Text>
        <Text style={[styles.title, { color: colors.text }]}>{lesson.title}</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>{lesson.description}</Text>

        {step === 'learn' && (
          <>
            <View style={{ marginTop: 16, marginBottom: 10 }}>
              <ProgressBar progress={(cardIndex + 1) / vocab.length} color={colors.accent} />
              <Text style={{ color: colors.textMuted, marginTop: 6, fontSize: 12 }}>Word {cardIndex + 1} of {vocab.length}</Text>
            </View>

            <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
              <Text style={{ fontSize: 72, marginBottom: 10 }}>{currentCard.image_emoji}</Text>
              <Text style={{ fontSize: 34, fontWeight: '900', color: colors.text, textAlign: 'center' }}>{currentCard.word}</Text>
              {currentCard.translation_en && lesson.language !== 'en' && (
                <Text style={{ fontSize: 18, color: colors.textMuted, marginTop: 8 }}>English: {currentCard.translation_en}</Text>
              )}
              {currentCard.translation_am && lesson.language !== 'am' && (
                <Text style={{ fontSize: 18, color: colors.textMuted, marginTop: 4 }}>????: {currentCard.translation_am}</Text>
              )}
              {currentCard.translation_om && lesson.language !== 'om' && (
                <Text style={{ fontSize: 18, color: colors.textMuted, marginTop: 4 }}>Afaan Oromo: {currentCard.translation_om}</Text>
              )}

              <TouchableOpacity
                onPress={() => speakText(currentCard.audio_text || currentCard.word, lesson.language)}
                style={[styles.listenBtn, { backgroundColor: colors.primarySoft }]}
              >
                <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>?? Listen</Text>
              </TouchableOpacity>
              <Text style={{ color: colors.textMuted, marginTop: 10, fontSize: 13, textAlign: 'center' }}>
                Tap listen, then say the word out loud!
              </Text>
            </Card>

            <View style={styles.navRow}>
              <PrimaryButton title="Back" onPress={onPrevCard} variant="outline" style={{ flex: 1, marginRight: 8 }} disabled={cardIndex === 0} />
              <PrimaryButton title={cardIndex === vocab.length - 1 ? 'Start quiz' : 'Next'} onPress={onNextCard} style={{ flex: 1, marginLeft: 8 }} />
            </View>

            <Card style={{ marginTop: 16 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16, marginBottom: 8 }}>Phrases to practice</Text>
              {lesson.content.phrases.map((p) => (
                <TouchableOpacity key={p.id} onPress={() => speakText(p.audio_text || p.text, lesson.language)} style={[styles.phraseRow, { borderColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }}>{p.text}</Text>
                    {p.translation_en !== p.text && <Text style={{ color: colors.textMuted, marginTop: 2, fontSize: 13 }}>{p.translation_en}</Text>}
                  </View>
                  <Text style={{ fontSize: 20 }}>??</Text>
                </TouchableOpacity>
              ))}
            </Card>
          </>
        )}

        {step === 'quiz' && currentQuiz && (
          <>
            <View style={{ marginTop: 16, marginBottom: 10 }}>
              <ProgressBar progress={(quizIndex + 1) / quiz.length} color={colors.secondary} />
              <Text style={{ color: colors.textMuted, marginTop: 6, fontSize: 12 }}>Question {quizIndex + 1} of {quiz.length}</Text>
            </View>

            <Card style={{ paddingVertical: 24 }}>
              {currentQuiz.image_emoji ? <Text style={{ fontSize: 56, textAlign: 'center', marginBottom: 10 }}>{currentQuiz.image_emoji}</Text> : null}
              <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text, textAlign: 'center', marginBottom: 18 }}>{currentQuiz.prompt}</Text>
              {currentQuiz.audio_text && (
                <TouchableOpacity onPress={() => speakText(currentQuiz.audio_text!, lesson.language)} style={{ alignSelf: 'center', marginBottom: 16 }}>
                  <Text style={{ color: colors.primary, fontWeight: '800' }}>?? Hear it</Text>
                </TouchableOpacity>
              )}
              {currentQuiz.options.map((opt) => {
                const isSelected = selected === opt;
                const isCorrect = opt === currentQuiz.answer;
                const show = answered;
                const bg = show && isCorrect ? '#EAFBEA' : show && isSelected && !isCorrect ? '#FFECEC' : isSelected ? colors.primarySoft : colors.surfaceAlt;
                const border = show && isCorrect ? '#4CD964' : show && isSelected && !isCorrect ? '#FF6B6B' : isSelected ? colors.primary : colors.border;
                return (
                  <TouchableOpacity key={opt} onPress={() => onAnswer(opt)} style={[styles.option, { backgroundColor: bg, borderColor: border }]}>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{opt}</Text>
                    {show && isCorrect && <Text> ?</Text>}
                    {show && isSelected && !isCorrect && <Text> ?</Text>}
                  </TouchableOpacity>
                );
              })}
            </Card>

            {answered && (
              <View style={{ marginTop: 14 }}>
                <Text style={{ textAlign: 'center', fontSize: 16, fontWeight: '700', color: selected === currentQuiz.answer ? '#2E9B4A' : colors.secondary, marginBottom: 12 }}>
                  {selected === currentQuiz.answer ? 'Great job! You got it! ??' : `Nice try! The answer is "${currentQuiz.answer}".`}
                </Text>
                <PrimaryButton title={quizIndex === quiz.length - 1 ? 'Finish lesson' : 'Next question'} onPress={onNextQuiz} />
              </View>
            )}
          </>
        )}

        {step === 'done' && (
          <Card style={{ alignItems: 'center', paddingVertical: 30, marginTop: 20 }}>
            <Text style={{ fontSize: 72 }}>??</Text>
            <Text style={{ fontSize: 28, fontWeight: '900', color: colors.text, marginTop: 10 }}>Lesson complete!</Text>
            <Text style={{ fontSize: 16, color: colors.textMuted, marginTop: 8, textAlign: 'center', lineHeight: 22 }}>
              You got {score} out of {quiz.length} correct. {score === quiz.length ? 'Perfect!' : 'Great practice!'}
            </Text>
            <Text style={{ fontSize: 22, marginTop: 12 }}>? +{Math.max(1, Math.round((score / Math.max(1, quiz.length)) * 3))} stars</Text>
            <PrimaryButton title="Practice again" onPress={restart} style={{ marginTop: 20, alignSelf: 'stretch' }} variant="outline" />
            <PrimaryButton title="Back to lessons" onPress={() => { stopSpeaking(); router.back(); }} style={{ marginTop: 10, alignSelf: 'stretch' }} />
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 30, fontWeight: '900' },
  sub: { fontSize: 15, marginTop: 4, lineHeight: 22 },
  listenBtn: { marginTop: 18, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16 },
  navRow: { flexDirection: 'row', marginTop: 16 },
  phraseRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  option: { padding: 16, borderRadius: 16, borderWidth: 2, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
