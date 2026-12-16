import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import * as IntentLauncher from 'expo-intent-launcher';
import {
  AudioModule,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
} from 'expo-audio';
import { SupportedLanguage } from '@/types';
import { BASE_URL } from '@/lib/api';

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

// Recording using expo-audio. Returns an AudioRecorder instance.
export type Recorder = InstanceType<typeof AudioModule.AudioRecorder>;

export async function startRecording(): Promise<Recorder> {
  const perm = await requestRecordingPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Microphone permission is needed so you can talk to the tutor.');
  }
  await setAudioModeAsync({
    allowsRecording: true,
    playsInSilentMode: true,
  });
  const recorder = new AudioModule.AudioRecorder(RecordingPresets.HIGH_QUALITY);
  await recorder.prepareToRecordAsync();
  recorder.record();
  return recorder;
}

export async function stopRecording(recorder: Recorder): Promise<string> {
  await recorder.stop();
  const uri = recorder.uri;
  try {
    recorder.release();
  } catch {
    // ignore cleanup errors
  }
  try {
    await setAudioModeAsync({ allowsRecording: false });
  } catch {
    // ignore
  }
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

// Browser speech recognition (Chrome/Edge) needs no API key and runs the whole
// voice flow on the web. Native apps keep using the backend/Whisper path above.
export function isBrowserSpeechAvailable(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  const w = window as any;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export interface BrowserSpeechHandlers {
  language: SupportedLanguage;
  onResult: (text: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}

export function startBrowserSpeech(handlers: BrowserSpeechHandlers): { stop: () => void } | null {
  if (!isBrowserSpeechAvailable()) return null;
  const w = window as any;
  const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
  const recognition = new Recognition();
  recognition.lang = LANG_LOCALE[handlers.language] || 'en-US';
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: any) => {
    const text = event?.results?.[0]?.[0]?.transcript || '';
    handlers.onResult(text);
  };
  recognition.onerror = (event: any) => {
    const messages: Record<string, string> = {
      'not-allowed': 'Microphone access was blocked. Allow the microphone and try again.',
      'service-not-allowed': 'Voice recognition is not allowed in this browser.',
      'no-speech': "I didn't hear anything. Tap the mic and try again.",
      network: 'Voice recognition needs an internet connection.',
    };
    handlers.onError?.(messages[event?.error] || 'Voice recognition was unavailable. You can type instead.');
  };
  recognition.onend = () => handlers.onEnd?.();

  try {
    recognition.start();
  } catch {
    handlers.onError?.('Could not start voice recognition. You can type instead.');
    return null;
  }
  return { stop: () => { try { recognition.stop(); } catch { /* already stopped */ } } };
}

// Android voice input works in Expo Go with no API key: it opens the phone's
// own speech-to-text screen and returns the final transcript as an intent extra.
export function isAndroidVoiceInputAvailable(): boolean {
  return Platform.OS === 'android';
}

export async function startAndroidVoiceInput(language: SupportedLanguage): Promise<string> {
  const result = await IntentLauncher.startActivityAsync('android.speech.action.RECOGNIZE_SPEECH', {
    extra: {
      'android.speech.extra.LANGUAGE_MODEL': 'web_search',
      'android.speech.extra.LANGUAGE': LANG_LOCALE[language] || 'en-US',
      'android.speech.extra.PROMPT': 'Speak now',
      'android.speech.extra.MAX_RESULTS': 1,
      'android.speech.extra.PARTIAL_RESULTS': false,
    },
  });

  if (result.resultCode !== IntentLauncher.ResultCode.Success) {
    throw new Error('Voice input was cancelled. Tap the mic to try again, or type your message.');
  }

  const extra: any = result.extra || {};
  const results = extra['android.speech.extra.RESULTS'] ?? extra['android.speech.extra.RESULTS_LIST'];
  const text = Array.isArray(results) ? results[0] : typeof results === 'string' ? results : null;
  if (!text || !String(text).trim()) {
    throw new Error("I couldn't hear that clearly. Please try again, or type your message.");
  }
  return String(text).trim();
}
