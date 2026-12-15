import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';
import { SupportedLanguage } from '@/types';
import { apiPost, BASE_URL } from '@/lib/api';

const LANG_LOCALE: Record<SupportedLanguage, string> = {
  en: 'en-US',
  am: 'am-ET',
  om: 'om-ET', // may not be available on device; we fallback
};

export function speakText(text: string, language: SupportedLanguage, onDone?: () => void) {
  // Stop any current speech first
  Speech.stop();
  const options: Speech.SpeechOptions = {
    language: LANG_LOCALE[language],
    pitch: 1.05,
    rate: 0.85, // slower for children
    onDone,
    onStopped: onDone,
    onError: () => {
      // Fallback: try English locale if specific locale unsupported (common for am/om on some devices)
      if (language !== 'en') {
        Speech.speak(text, { language: 'en-US', pitch: 1.05, rate: 0.85, onDone, onStopped: onDone });
      } else {
        onDone?.();
      }
    },
  };
  Speech.speak(text, options);
}

export function stopSpeaking() {
  Speech.stop();
}

export async function getAvailableVoices() {
  try {
    return await Speech.getAvailableVoicesAsync();
  } catch {
    return [];
  }
}

export async function isLanguageVoiceAvailable(language: SupportedLanguage): Promise<boolean> {
  const voices = await getAvailableVoices();
  const prefix = language === 'en' ? 'en' : language === 'am' ? 'am' : 'om';
  return voices.some((v) => v.language?.toLowerCase().startsWith(prefix));
}

// Recording using expo-av. Returns local uri.
export async function startRecording(): Promise<Audio.Recording> {
  const perm = await Audio.requestPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Microphone permission is needed so you can talk to the tutor.');
  }
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: true,
    playsInSilentModeIOS: true,
  });
  const recording = new Audio.Recording();
  await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
  await recording.startAsync();
  return recording;
}

export async function stopRecording(recording: Audio.Recording): Promise<string> {
  await recording.stopAndUnloadAsync();
  await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
  const uri = recording.getURI();
  if (!uri) throw new Error('Could not save recording.');
  return uri;
}

export interface TranscribeResult {
  text: string;
  language?: string;
}

// Sends audio to backend for transcription (Whisper or compatible). 
// This is the reliable path for Amharic/Afaan Oromo where device STT may be unavailable.
export async function transcribeAudio(uri: string, language: SupportedLanguage): Promise<TranscribeResult> {
  const form = new FormData();
  const filename = uri.split('/').pop() || 'recording.m4a';
  const ext = filename.split('.').pop()?.toLowerCase();
  const mime = ext === 'wav' ? 'audio/wav' : ext === 'mp3' ? 'audio/mpeg' : ext === 'webm' ? 'audio/webm' : 'audio/m4a';

  // React Native FormData file shape
  form.append('file', { uri, name: filename, type: mime } as any);
  form.append('language', language);

  const res = await fetch(`${BASE_URL}/api/transcribe`, {
    method: 'POST',
    body: form,
    // do NOT set Content-Type; fetch will set boundary
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Could not understand the audio. Please try again.');
  }
  return res.json();
}

export function isSpeechRecognitionAvailable() {
  // We rely on backend transcription, which works when backend is configured.
  // Device-native STT varies; we expose this as "voice available via backend".
  return true;
}
