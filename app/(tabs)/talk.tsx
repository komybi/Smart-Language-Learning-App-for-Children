import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, Animated } from 'react-native';
import { Audio } from 'expo-av';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { LANGUAGES } from '@/constants/languages';
import { ChatMessage, SupportedLanguage } from '@/types';
import { speakText, stopSpeaking, startRecording, stopRecording, transcribeAudio } from '@/services/speech';
import { sendChatMessage, getOfflineReply } from '@/services/ai';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Mode = 'voice' | 'text';

export default function TalkScreen() {
  const { colors } = useTheme();
  const { activeChild } = useChild();
  const [language, setLanguage] = useState<SupportedLanguage>(activeChild?.preferred_language || 'en');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('voice');
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (activeChild?.preferred_language) setLanguage(activeChild.preferred_language);
  }, [activeChild?.id]);

  useEffect(() => {
    // load recent conversation
    (async () => {
      if (!activeChild) return;
      const raw = await AsyncStorage.getItem(`lt_chat_${activeChild.id}_${language}`);
      if (raw) setMessages(JSON.parse(raw));
      else setMessages([starterMessage(language, activeChild.nickname)]);
    })();
  }, [activeChild?.id, language]);

  useEffect(() => {
    if (!activeChild) return;
    AsyncStorage.setItem(`lt_chat_${activeChild.id}_${language}`, JSON.stringify(messages.slice(-40))).catch(() => {});
  }, [messages, activeChild?.id, language]);

  useEffect(() => {
    if (listening || speaking) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.2, duration: 500, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    } else {
      pulse.setValue(1);
    }
  }, [listening, speaking]);

  const scrollToEnd = () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

  const addMessage = (role: 'user' | 'assistant', text: string) => {
    const msg: ChatMessage = { id: `${Date.now()}-${Math.random()}`, role, text, language, createdAt: Date.now() };
    setMessages((prev) => [...prev, msg]);
    scrollToEnd();
    return msg;
  };

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;
    setError(null);
    setInput('');
    addMessage('user', trimmed);
    setThinking(true);
    try {
      const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.text }));
      let reply: string;
      try {
        const res = await sendChatMessage({
          message: trimmed,
          language,
          ageGroup: activeChild?.age_group || '4-6',
          childName: activeChild?.nickname || 'Friend',
          history,
        });
        reply = res.reply;
      } catch (e: any) {
        // Graceful fallback when backend is not running
        reply = getOfflineReply(language, trimmed);
        setError('Using offline practice mode. Connect the backend for full AI conversations.');
      }
      addMessage('assistant', reply);
      setSpeaking(true);
      speakText(reply, language, () => setSpeaking(false));
      // award a small star for practice
      await bumpPracticeStat(activeChild?.id);
    } catch (e: any) {
      setError(e?.message || 'Something went wrong. Please try again.');
    } finally {
      setThinking(false);
    }
  };

  const onMicPress = async () => {
    if (thinking) return;
    if (listening && recording) {
      // stop
      try {
        setListening(false);
        const uri = await stopRecording(recording);
        setRecording(null);
        setThinking(true);
        try {
          const res = await transcribeAudio(uri, language);
          const text = res.text?.trim();
          if (text) {
            setThinking(false);
            await handleSend(text);
            return;
          } else {
            setError("I couldn't hear that clearly. Please try again, or type your message.");
          }
        } catch (e: any) {
          // backend transcription unavailable - prompt text fallback
          setError('Voice transcription needs the backend server. You can type your message below.');
        } finally {
          setThinking(false);
        }
      } catch (e: any) {
        setListening(false);
        setRecording(null);
        setThinking(false);
        setError(e?.message || 'Could not stop recording.');
      }
      return;
    }

    // start
    try {
      setError(null);
      const rec = await startRecording();
      setRecording(rec);
      setListening(true);
    } catch (e: any) {
      Alert.alert('Microphone', e?.message || 'Microphone permission is needed.');
    }
  };

  const onReplay = (text: string) => {
    setSpeaking(true);
    speakText(text, language, () => setSpeaking(false));
  };

  const onStopSpeaking = () => {
    stopSpeaking();
    setSpeaking(false);
  };

  const langMeta = LANGUAGES.find((l) => l.code === language)!;

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={10}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>Talk with AI Tutor</Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>Practice speaking {langMeta.name} {langMeta.flag}</Text>
          </View>
          <TouchableOpacity onPress={() => setMode(mode === 'voice' ? 'text' : 'voice')} style={[styles.modeBtn, { backgroundColor: colors.primarySoft }]}>
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>{mode === 'voice' ? '⌨️ Text' : '🎤 Voice'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10, maxHeight: 44 }}>
          {LANGUAGES.map((l) => {
            const sel = l.code === language;
            return (
              <TouchableOpacity
                key={l.code}
                onPress={() => setLanguage(l.code)}
                style={[styles.langChip, { backgroundColor: sel ? colors.primary : colors.surface, borderColor: sel ? colors.primary : colors.border }]}
              >
                <Text style={{ color: sel ? '#fff' : colors.text, fontWeight: '700', fontSize: 13 }}>{l.flag} {l.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Card style={{ flex: 1, padding: 0, overflow: 'hidden' }} >
          <View style={[styles.tutorBar, { backgroundColor: colors.primarySoft, borderBottomColor: colors.border }]}>
            <Animated.Text style={{ fontSize: 34, transform: [{ scale: pulse }] }}>🦊</Animated.Text>
            <View style={{ marginLeft: 10, flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>Lulu the Tutor</Text>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                {listening ? '🎤 Listening... speak now!' : speaking ? '🔊 Speaking...' : thinking ? '🤔 Thinking...' : 'Ready to chat!'}
              </Text>
            </View>
            {speaking && (
              <TouchableOpacity onPress={onStopSpeaking} style={[styles.smallBtn, { backgroundColor: colors.secondary }]}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>Stop</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 14, paddingBottom: 20 }} showsVerticalScrollIndicator={false} onContentSizeChange={scrollToEnd}>
            {messages.map((m) => (
              <View key={m.id} style={[styles.bubbleRow, m.role === 'user' ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start' }]}>
                {m.role === 'assistant' && <Text style={{ fontSize: 22, marginRight: 6, marginTop: 4 }}>🦊</Text>}
                <View style={{ maxWidth: '78%' }}>
                  <View style={[styles.bubble, m.role === 'user' ? { backgroundColor: colors.primary } : { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border }]}>
                    <Text style={{ color: m.role === 'user' ? '#fff' : colors.text, fontSize: 16, lineHeight: 22 }}>{m.text}</Text>
                  </View>
                  {m.role === 'assistant' && (
                    <TouchableOpacity onPress={() => onReplay(m.text)} style={{ marginTop: 4, marginLeft: 6 }}>
                      <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>🔊 Play again</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
            {thinking && (
              <View style={[styles.bubbleRow, { justifyContent: 'flex-start' }]}>
                <Text style={{ fontSize: 22, marginRight: 6 }}>🦊</Text>
                <View style={[styles.bubble, { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border }]}>
                  <Text style={{ color: colors.textMuted, fontSize: 16 }}>...</Text>
                </View>
              </View>
            )}
          </ScrollView>
        </Card>

        {error ? <Text style={{ color: colors.secondary, marginTop: 8, fontSize: 12, textAlign: 'center' }}>{error}</Text> : null}

        <View style={styles.inputArea}>
          {mode === 'voice' ? (
            <View style={styles.voiceRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.textMuted, fontSize: 13, textAlign: 'center', marginBottom: 8 }}>
                  {listening ? 'Tap the mic to stop' : 'Tap the mic to talk'}
                </Text>
                <TouchableOpacity onPress={onMicPress} activeOpacity={0.85} style={[styles.micBtn, { backgroundColor: listening ? colors.danger : colors.primary }]}>
                  <Animated.Text style={{ fontSize: 34, transform: [{ scale: pulse }] }}>{listening ? '⏹️' : '🎤'}</Animated.Text>
                </TouchableOpacity>
                <Text style={{ color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 8 }}>
                  Or type a message below
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.textRow}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={langMeta.code === 'am' ? 'መልእክት ጻፍ...' : langMeta.code === 'om' ? 'Ergaa barreessi...' : 'Type a message...'}
              placeholderTextColor={colors.textMuted}
              style={[styles.textInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              onSubmitEditing={() => handleSend(input)}
              returnKeyType="send"
            />
            <TouchableOpacity
              onPress={() => handleSend(input)}
              style={[styles.sendBtn, { backgroundColor: colors.primary, opacity: input.trim() ? 1 : 0.5 }]}
              disabled={!input.trim() || thinking}
            >
              <Text style={{ color: '#fff', fontWeight: '900', fontSize: 18 }}>➤</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function starterMessage(language: SupportedLanguage, name: string): ChatMessage {
  const text =
    language === 'am'
      ? `ሰላም ${name}! እኔ ሉሉ ነኝ፣ የቋንቋ ጓደኛህ። አብረን መማር እንችላለን! እንዴት ነህ?`
      : language === 'om'
      ? `Akkam ${name}! Ani Lulu dha, hiriyyaa afaanii kee. Waliin barachuu dandeenya! Akkam jirta?`
      : `Hello ${name}! I'm Lulu, your language friend. Let's learn together! How are you today?`;
  return { id: 'starter', role: 'assistant', text, language, createdAt: Date.now() };
}

async function bumpPracticeStat(childId?: string) {
  if (!childId) return;
  const key = `lt_progress_${childId}`;
  const raw = await AsyncStorage.getItem(key);
  const p = raw ? JSON.parse(raw) : { stars: 0, completedLessons: [], streak: 1, minutes: 0, practiceCount: 0 };
  p.practiceCount = (p.practiceCount || 0) + 1;
  if (p.practiceCount % 5 === 0) p.stars = (p.stars || 0) + 1;
  p.minutes = (p.minutes || 0) + 1;
  await AsyncStorage.setItem(key, JSON.stringify(p));
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: '900' },
  sub: { fontSize: 13, marginTop: 2, fontWeight: '600' },
  modeBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  langChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  tutorBar: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1 },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  bubbleRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-start' },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  inputArea: { paddingVertical: 10 },
  voiceRow: { alignItems: 'center', marginBottom: 6 },
  micBtn: { width: 76, height: 76, borderRadius: 38, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  textRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  textInput: { flex: 1, borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  sendBtn: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
