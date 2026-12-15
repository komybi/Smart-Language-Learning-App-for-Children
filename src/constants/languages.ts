import { SupportedLanguage } from '@/types';

export const LANGUAGES: { code: SupportedLanguage; name: string; nativeName: string; flag: string; greeting: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', greeting: 'Hello!' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹', greeting: 'ሰላም!' },
  { code: 'om', name: 'Afaan Oromo', nativeName: 'Afaan Oromo', flag: '🌿', greeting: 'Akkam!' },
];

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'English',
  am: 'አማርኛ (Amharic)',
  om: 'Afaan Oromo',
};

export const AGE_GROUPS = [
  { value: '4-6', label: '4 - 6 years', emoji: '🌱' },
  { value: '7-9', label: '7 - 9 years', emoji: '🌟' },
  { value: '10-12', label: '10 - 12 years', emoji: '🚀' },
] as const;

export const AVATARS = ['🦁', '🐼', '🦊', '🐰', '🐸', '🦄', '🐯', '🐵', '🐨', '🦋'];

export const LEVEL_COLORS = {
  beginner: '#4CD964',
  intermediate: '#FFB020',
  advanced: '#FF6B6B',
} as const;
