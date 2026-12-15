export type SupportedLanguage = 'en' | 'am' | 'om';

export type AgeGroup = '4-6' | '7-9' | '10-12';

export type LessonLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Parent {
  id: string;
  user_id: string;
  display_name: string;
  created_at: string;
}

export interface ChildProfile {
  id: string;
  parent_id: string;
  nickname: string;
  age_group: AgeGroup;
  avatar: string;
  preferred_language: SupportedLanguage;
  daily_goal_minutes: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  language: SupportedLanguage;
  level: LessonLevel;
  category: string;
  title: string;
  description: string;
  icon: string;
  order_index: number;
  content: LessonContent;
}

export interface LessonContent {
  vocabulary: VocabularyItem[];
  phrases: PhraseItem[];
  quiz: QuizQuestion[];
}

export interface VocabularyItem {
  id: string;
  word: string;
  translation_en?: string;
  translation_am?: string;
  translation_om?: string;
  pronunciation_hint?: string;
  image_emoji: string;
  audio_text?: string; // text to speak
}

export interface PhraseItem {
  id: string;
  text: string;
  translation_en: string;
  audio_text?: string;
}

export interface QuizQuestion {
  id: string;
  type: 'listen-choose' | 'word-match' | 'fill-blank' | 'picture-name';
  prompt: string;
  options: string[];
  answer: string;
  image_emoji?: string;
  audio_text?: string;
}

export interface LessonProgress {
  id: string;
  child_id: string;
  lesson_id: string;
  completed: boolean;
  score: number;
  stars: number;
  completed_at?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: SupportedLanguage;
  createdAt: number;
}

export interface Achievement {
  id: string;
  key: string;
  title: string;
  description: string;
  icon: string;
}

export interface ChildAchievement {
  id: string;
  child_id: string;
  achievement_key: string;
  earned_at: string;
}

export interface DailyActivity {
  id: string;
  child_id: string;
  activity_date: string;
  minutes_spent: number;
  lessons_completed: number;
  stars_earned: number;
  streak_day: number;
}

export interface ParentalSettings {
  id: string;
  child_id: string;
  daily_limit_minutes: number;
  ai_chat_enabled: boolean;
  voice_enabled: boolean;
  allowed_languages: SupportedLanguage[];
}

export interface ConversationSession {
  id: string;
  child_id: string;
  language: SupportedLanguage;
  started_at: string;
  messages: ChatMessage[];
}
