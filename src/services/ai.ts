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
    "That's great! 🎉 Can you tell me your favorite animal?",
    "Nice try! Let's practice together. Can you say: 'Hello, how are you?'",
    "Wonderful! What color do you like best?",
    "I love learning with you! Can you count from 1 to 5?",
    "Good job! 🌟 Let's try another word. Can you say 'Thank you'?",
    "You are doing well! What did you eat today?",
    "Let's play a guessing game! I am thinking of an animal that says 'meow'. What is it?",
    "Great talking to you! Can you tell me about your family?",
  ],
  am: [
    "በጣም ጥሩ! 🎉 የምትወደው እንስሳ ምንድን ነው?",
    "ጥሩ ሙከራ! አብረን እንለማመድ። 'ሰላም እንዴት ነህ?' ብለህ ልትናገር ትችላለህ?",
    "አስደናቂ! የምትወደው ቀለም ምንድን ነው?",
    "ከአንተ ጋር መማር ደስ ይለኛል! ከ1 እስከ 5 መቁጠር ትችላለህ?",
    "ጎበዝ! 🌟 አንድ ቃል እንሞክር። 'አመሰግናለሁ' ማለት ትችላለህ?",
    "በርታ! ዛሬ ምን በላህ?",
    "ጨዋታ እንጫወት! 'ሜው' የሚል እንስሳ አስቤያለሁ። ምን ይሆን?",
    "ስለ ቤተሰብህ ልትነግረኝ ትችላለህ?",
  ],
  om: [
    "Baay'ee gaariidha! 🎉 Bineensa ati jaallattu maali?",
    "Yaalii gaarii! Waliin haa shaakallu. 'Akkam, akkam jirta?' jechuu dandeessaa?",
    "Namatti tola! Halluun ati jaallattu maali?",
    "Si waliin barachuun na gammachiisa! 1 hanga 5 lakkaa'uu dandeessaa?",
    "Goobaa! 🌟 Jecha haaraa haa yaallu. 'Galatoomi' jechuu dandeessaa?",
    "Hojiin kee bareeda! Har'a maal nyaatte?",
    "Tapha haa taphannu! Bineensa 'miyaaw' jedhu yaadaa jira. Maali?",
    "Waa'ee maatii kee naaf himuu dandeessaa?",
  ],
};

const lastPick: Partial<Record<SupportedLanguage, number>> = {};

export function getOfflineReply(language: SupportedLanguage, message: string): string {
  const list = FALLBACK[language];
  // Vary the reply each turn so the child does not hear the same question twice.
  const seed = Array.from(message).reduce((sum, ch) => sum + ch.charCodeAt(0), 0) + message.length;
  let idx = seed % list.length;
  if (idx === lastPick[language]) idx = (idx + 1) % list.length;
  lastPick[language] = idx;
  return list[idx];
}
