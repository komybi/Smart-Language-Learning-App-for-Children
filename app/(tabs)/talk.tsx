import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, Animated } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { LANGUAGES } from '@/constants/languages';
import { ChatMessage, SupportedLanguage } from '@/types';
import { speakText, stopSpeaking, startRecording, stopRecording, transcribeAudio, isBrowserSpeechAvailable, startBrowserSpeech, isAndroidVoiceInputAvailable, startAndroidVoiceInput, type Recorder } from '@/services/speech';
import { sendChatMessage, getOfflineReply } from '@/services/ai';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getPreferences, setPreference } from '@/services/preferences';

type Mode = 'voice' | 'text';

// Keep only the newest messages so long conversations stay fast.
const MAX_CHAT_MESSAGES = 20;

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
  const [autoTalk, setAutoTalk] = useState(true);
  const [speakReplies, setSpeakReplies] = useState(true);
  const [recording, setRecording] = useState<Recorder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<any>(null);
  const pulse = useRef(new Animated.Value(1)).current;

  // refs keep async callbacks in sync with latest state
  const languageRef = useRef(language);
  const modeRef = useRef(mode);
  const autoTalkRef = useRef(autoTalk);
  const speakRepliesRef = useRef(speakReplies);
  const thinkingRef = useRef(false);
  const listeningRef = useRef(false);
  const speakingRef = useRef(false);
  const recordingRef = useRef<Recorder | null>(null);
  const browserSpeechRef = useRef<{ stop: () => void } | null>(null);
  const userStoppedRef = useRef(false);
  const hydratedRef = useRef(false);
  const startListeningRef = useRef<() => Promise<void>>(async () => {});
  const processUserTextRef = useRef<(text: string) => Promise<void>>(async () => {});

  languageRef.current = language;
  modeRef.current = mode;
  autoTalkRef.current = autoTalk;
  speakRepliesRef.current = speakReplies;

  useEffect(() => {
    if (activeChild?.preferred_language) setLanguage(activeChild.preferred_language);
  }, [activeChild?.id]);

  useEffect(() => {
    getPreferences()
      .then((p) => {
        setAutoTalk(p.autoTalk);
        setSpeakReplies(p.speakReplies);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    hydratedRef.current = false;
    (async () => {
      if (!activeChild) return;
      const raw = await AsyncStorage.getItem(`lt_chat_${activeChild.id}_${language}`);
      let stored: ChatMessage[] = [];
      try {
        stored = raw ? JSON.parse(raw) : [];
      } catch {
        stored = [];
      }
      const initial = stored.length ? stored : [starterMessage(language, activeChild.nickname)];
      setMessages(initial.slice(-MAX_CHAT_MESSAGES));
      hydratedRef.current = true;
    })();
  }, [activeChild?.id, language]);

  useEffect(() => {
    if (!activeChild || !hydratedRef.current) return;
    AsyncStorage.setItem(`lt_chat_${activeChild.id}_${language}`, JSON.stringify(messages.slice(-MAX_CHAT_MESSAGES))).catch(() => {});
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
    }
    pulse.setValue(1);
  }, [listening, speaking]);

  const scrollToEnd = () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

  const addMessage = (role: 'user' | 'assistant', text: string) => {
    const msg: ChatMessage = { id: `${Date.now()}-${Math.random()}`, role, text, language: languageRef.current, createdAt: Date.now() };
    setMessages((prev) => [...prev, msg].slice(-MAX_CHAT_MESSAGES));
    scrollToEnd();
    return msg;
  };

  const speakReply = (text: string) => {
    if (!speakRepliesRef.current) return;
    userStoppedRef.current = false;
    speakingRef.current = true;
    setSpeaking(true);
    speakText(text, languageRef.current, () => {
      speakingRef.current = false;
      setSpeaking(false);
      if (userStoppedRef.current) return;
      // Keep the conversation going like a real chat: listen again after the tutor speaks.
      if (autoTalkRef.current && modeRef.current === 'voice' && !thinkingRef.current) {
        setTimeout(() => startListeningRef.current(), 350);
      }
    });
  };

  const finishBrowserSpeech = () => {
    browserSpeechRef.current = null;
    listeningRef.current = false;
    setListening(false);
  };

  const startListening = async () => {
    if (thinkingRef.current || listeningRef.current || recordingRef.current || browserSpeechRef.current) return;
    setError(null);

    if (isBrowserSpeechAvailable()) {
      listeningRef.current = true;
      setListening(true);
      const handle = startBrowserSpeech({
        language: languageRef.current,
        onResult: (text) => {
          finishBrowserSpeech();
          if (text.trim()) processUserTextRef.current(text);
          else setError("I couldn't hear that clearly. Please try again, or type your message.");
        },
        onError: (message) => {
          finishBrowserSpeech();
          setError(message);
        },
        onEnd: finishBrowserSpeech,
      });
      if (handle) browserSpeechRef.current = handle;
      else finishBrowserSpeech();
      return;
    }

    if (isAndroidVoiceInputAvailable()) {
      listeningRef.current = true;
      setListening(true);
      try {
        const text = await startAndroidVoiceInput(languageRef.current);
        if (text.trim()) await processUserTextRef.current(text);
        else setError("I couldn't hear that clearly. Please try again, or type your message.");
      } catch (e: any) {
        setError(e?.message || 'Voice input was unavailable. You can type your message below.');
      } finally {
        listeningRef.current = false;
        setListening(false);
      }
      return;
    }

    try {
      const rec = await startRecording();
      recordingRef.current = rec;
      setRecording(rec);
      listeningRef.current = true;
      setListening(true);
    } catch (e: any) {
      Alert.alert('Microphone', e?.message || 'Microphone permission is needed.');
    }
  };
  startListeningRef.current = startListening;

  const processUserText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setError(null);
    setInput('');
    addMessage('user', trimmed);
    thinkingRef.current = true;
    setThinking(true);
    try {
      const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.text }));
      let reply: string;
      try {
        const res = await sendChatMessage({
          message: trimmed,
          language: languageRef.current,
          ageGroup: activeChild?.age_group || '4-6',
          childName: activeChild?.nickname || 'Friend',
          history,
        });
        reply = res.reply;
      } catch {
        reply = getOfflineReply(languageRef.current, trimmed);
        setError('Using offline practice mode. Full AI replies need a funded AI key.');
      }
      addMessage('assistant', reply);
      speakReply(reply);
      await bumpPracticeStat(activeChild?.id);
    } catch (e: any) {
      setError(e?.message || 'Something went wrong. Please try again.');
    } finally {
      thinkingRef.current = false;
      setThinking(false);
    }
  };
  processUserTextRef.current = processUserText;

  const handleSend = (text: string) => {
    if (thinkingRef.current) return;
    processUserText(text);
  };

  const onMicPress = async () => {
    if (thinkingRef.current) return;
    if (browserSpeechRef.current) {
      browserSpeechRef.current.stop();
      return;
    }
    if (recordingRef.current) {
      const rec = recordingRef.current;
      try {
        listeningRef.current = false;
        setListening(false);
        const uri = await stopRecording(rec);
        recordingRef.current = null;
        setRecording(null);
        thinkingRef.current = true;
        setThinking(true);
        try {
          const res = await transcribeAudio(uri, languageRef.current);
          const text = res.text?.trim();
          if (text) {
            await processUserText(text);
          } else {
            setError("I couldn't hear that clearly. Please try again, or type your message.");
          }
        } catch {
          setError('Voice input is unavailable here. You can type your message below.');
        } finally {
          thinkingRef.current = false;
          setThinking(false);
        }
      } catch (e: any) {
        listeningRef.current = false;
        recordingRef.current = null;
        setRecording(null);
        thinkingRef.current = false;
        setThinking(false);
        setError(e?.message || 'Could not stop recording.');
      }
      return;
    }
    await startListening();
  };

  const toggleAutoTalk = () => {
    const next = !autoTalk;
    setAutoTalk(next);
    setPreference('autoTalk', next).catch(() => {});
  };

  const onReplay = (text: string) => speakReply(text);

  const onStopSpeaking = () => {
    userStoppedRef.current = true;
    stopSpeaking();
    speakingRef.current = false;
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
            <Ionicons name={mode === 'voice' ? 'text' : 'mic'} size={14} color={colors.primary} />
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12, marginLeft: 4 }}>{mode === 'voice' ? 'Text' : 'Voice'}</Text>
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

        <Card style={{ flex: 1, padding: 0, overflow: 'hidden' }}>
          <View style={[styles.tutorBar, { backgroundColor: colors.primarySoft, borderBottomColor: colors.border }]}>
            <Animated.View style={{ transform: [{ scale: pulse }] }}>
              <Ionicons name="happy" size={34} color={colors.primary} />
            </Animated.View>
            <View style={{ marginLeft: 10, flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>Lulu the Tutor</Text>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                {listening ? 'Listening... speak now!' : speaking ? 'Speaking your reply...' : thinking ? 'Thinking...' : 'Ready to chat!'}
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
                {m.role === 'assistant' && <Ionicons name="happy-outline" size={22} color={colors.primary} style={{ marginRight: 6, marginTop: 4 }} />}
                <View style={{ maxWidth: '78%' }}>
                  <View style={[styles.bubble, m.role === 'user' ? { backgroundColor: colors.primary } : { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border }]}>
                    <Text style={{ color: m.role === 'user' ? '#fff' : colors.text, fontSize: 16, lineHeight: 22 }}>{m.text}</Text>
                  </View>
                  {m.role === 'assistant' && (
                    <TouchableOpacity onPress={() => onReplay(m.text)} style={{ marginTop: 4, marginLeft: 6, flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="play-circle-outline" size={14} color={colors.primary} />
                      <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700', marginLeft: 4 }}>Replay aloud</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
            {thinking && (
              <View style={[styles.bubbleRow, { justifyContent: 'flex-start' }]}>
                <Ionicons name="happy-outline" size={22} color={colors.primary} style={{ marginRight: 6 }} />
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
              <TouchableOpacity onPress={toggleAutoTalk} style={[styles.autoChip, { borderColor: colors.border, backgroundColor: autoTalk ? colors.primarySoft : colors.surface }]}>
                <Text style={{ color: autoTalk ? colors.primary : colors.textMuted, fontWeight: '700', fontSize: 12 }}>
                  Auto-talk: {autoTalk ? 'On' : 'Off'}
                </Text>
              </TouchableOpacity>
              <Text style={{ color: colors.textMuted, fontSize: 13, textAlign: 'center', marginBottom: 8 }}>
                {listening
                  ? isAndroidVoiceInputAvailable()
                    ? 'Speak now on your phone'
                    : 'Tap the mic to stop'
                  : 'Tap the mic to talk'}
              </Text>
              <TouchableOpacity onPress={onMicPress} activeOpacity={0.85} style={[styles.micBtn, { backgroundColor: listening ? colors.danger : colors.primary }]}>
                <Animated.View style={{ transform: [{ scale: pulse }] }}>
                  <Ionicons name={listening ? 'stop' : 'mic'} size={34} color="#fff" />
                </Animated.View>
              </TouchableOpacity>
              <Text style={{ color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 8 }}>
                Auto-talk keeps the conversation going. Or type below.
              </Text>
            </View>
          ) : null}

          <View style={styles.textRow}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Type a message..."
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
              <Ionicons name="send" size={20} color="#fff" />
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
      ? `Hello ${name}! I am Lulu, your language friend. Let us learn Amharic together! How are you today?`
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
  modeBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, flexDirection: 'row', alignItems: 'center' },
  langChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  tutorBar: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1 },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  bubbleRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-start' },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  inputArea: { paddingVertical: 10 },
  voiceRow: { alignItems: 'center', marginBottom: 6 },
  autoChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  micBtn: { width: 76, height: 76, borderRadius: 38, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  textRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  textInput: { flex: 1, borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  sendBtn: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
