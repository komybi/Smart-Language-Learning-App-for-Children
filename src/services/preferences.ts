import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Preferences {
  autoTalk: boolean;
  speakReplies: boolean;
  showWelcomeOnLaunch: boolean;
}

const KEYS: Record<keyof Preferences, string> = {
  autoTalk: 'lt_pref_auto_talk',
  speakReplies: 'lt_pref_speak_replies',
  showWelcomeOnLaunch: 'lt_pref_show_welcome_on_launch',
};

const DEFAULTS: Preferences = {
  autoTalk: true,
  speakReplies: true,
  // Landing page first by default, even if a parent session is still saved.
  showWelcomeOnLaunch: true,
};

function readBool(value: string | null, fallback: boolean): boolean {
  if (value === null) return fallback;
  try {
    const parsed = JSON.parse(value);
    return typeof parsed === 'boolean' ? parsed : fallback;
  } catch {
    return value === 'true' ? true : value === 'false' ? false : fallback;
  }
}

export async function getPreferences(): Promise<Preferences> {
  const values = await AsyncStorage.multiGet(Object.values(KEYS));
  const map = Object.fromEntries(values) as Record<string, string | null>;
  return {
    autoTalk: readBool(map[KEYS.autoTalk], DEFAULTS.autoTalk),
    speakReplies: readBool(map[KEYS.speakReplies], DEFAULTS.speakReplies),
    showWelcomeOnLaunch: readBool(map[KEYS.showWelcomeOnLaunch], DEFAULTS.showWelcomeOnLaunch),
  };
}

export async function setPreference<K extends keyof Preferences>(key: K, value: Preferences[K]): Promise<void> {
  await AsyncStorage.setItem(KEYS[key], JSON.stringify(value));
}
