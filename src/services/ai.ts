import { apiPost } from '@/lib/api';
import { ChatMessage, SupportedLanguage } from '@/types';

export interface ChatRequest {
  message: string;
  language: SupportedLanguage;
  ageGroup: string;
  childName: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  lessonContext?: string;
}

export interface ChatResponse {
  reply: string;
  moderation?: 'ok' | 'redirected';
}

export async function sendChatMessage(req: ChatRequest): Promise<ChatResponse> {
  return apiPost<ChatResponse>('/api/chat', req);
}

// A small local safe fallback for offline/demo mode when backend is unreachable.
// This is NOT presented as "AI" magic; it's a friendly practice helper so the app remains usable.
const FALLBACK: Record<SupportedLanguage, string[]> = {
  en: [
    "That's great! Can you tell me your favorite animal?",
    "Nice try! Let's practice together. Can you say: 'Hello, how are you?'",
    "Wonderful! What color do you like?",
    "I am happy to learn with you! Can you count from 1 to 5?",
    "Good job! Let's try another word. Can you say 'Thank you'?",
  ],
  am: [
    "በጣም ጥሩ! የምትወደው እንስሳ ምንድን ነው?",
    "ጥሩ ሙከራ! አብረን እንለማመድ። 'ሰላም እንዴት ነህ?' ብለህ ልትናገር ትችላለህ?",
    "አስደናቂ! የምትወደው ቀለም ምንድን ነው?",
    "ከአንተ ጋር መማር ደስ ይለኛል! ከ1 እስከ 5 መቁጠር ትችላለህ?",
  ],
  om: [
    "Baay'ee gaariidha! Bineensa ati jaallattu maali?",
    "Yaalii gaarii! Waliin haa shaakallu. 'Akkam, akkam jirta?' jechuu dandeessaa?",
    "Namatti tola! Halluun ati jaallattu maali?",
    "Si waliin barachuun na gammachiisa! 1 hanga 5 lakkaa'uu dandeessaa?",
  ],
};

export function getOfflineReply(language: SupportedLanguage, message: string): string {
  const list = FALLBACK[language];
  // simple deterministic pick based on message length
  const idx = Math.abs(message.length + message.charCodeAt(0) || 0) % list.length;
  return list[idx];
}
