import { Lesson, SupportedLanguage } from '@/types';

// Sample lesson content for all three languages. In production this would come from Supabase / CMS.
export const LESSONS: Lesson[] = [
  // ENGLISH - Beginner
  {
    id: 'en-greetings',
    language: 'en',
    level: 'beginner',
    category: 'Greetings',
    title: 'Hello & Goodbye',
    description: 'Learn friendly greetings in English.',
    icon: '👋',
    order_index: 1,
    content: {
      vocabulary: [
        { id: 'en-g1', word: 'Hello', translation_am: 'ሰላም', translation_om: 'Akkam', image_emoji: '👋', audio_text: 'Hello' },
        { id: 'en-g2', word: 'Good morning', translation_am: 'እንደምን አደሩ', translation_om: 'Akkam bulte', image_emoji: '🌅', audio_text: 'Good morning' },
        { id: 'en-g3', word: 'Goodbye', translation_am: 'ደህና ሁን', translation_om: 'Nagaatti', image_emoji: '👋', audio_text: 'Goodbye' },
        { id: 'en-g4', word: 'Thank you', translation_am: 'አመሰግናለሁ', translation_om: 'Galatoomi', image_emoji: '🙏', audio_text: 'Thank you' },
        { id: 'en-g5', word: 'Please', translation_am: 'እባክህ', translation_om: 'Maaloo', image_emoji: '🥺', audio_text: 'Please' },
        { id: 'en-g6', word: 'My name is...', translation_am: 'ስሜ ... ነው', translation_om: 'Maqaan koo ...', image_emoji: '😊', audio_text: 'My name is' },
      ],
      phrases: [
        { id: 'en-gp1', text: 'Hello! How are you?', translation_en: 'Hello! How are you?', audio_text: 'Hello! How are you?' },
        { id: 'en-gp2', text: 'I am fine, thank you.', translation_en: 'I am fine, thank you.', audio_text: 'I am fine, thank you.' },
        { id: 'en-gp3', text: 'What is your name?', translation_en: 'What is your name?', audio_text: 'What is your name?' },
      ],
      quiz: [
        { id: 'en-gq1', type: 'listen-choose', prompt: 'Which word means a friendly hello?', options: ['Hello', 'Goodbye', 'Please', 'Sorry'], answer: 'Hello', audio_text: 'Hello' },
        { id: 'en-gq2', type: 'picture-name', prompt: 'What do you say in the morning?', options: ['Good morning', 'Good night', 'Goodbye', 'Thank you'], answer: 'Good morning', image_emoji: '🌅' },
        { id: 'en-gq3', type: 'listen-choose', prompt: 'Pick "Thank you"', options: ['Please', 'Thank you', 'Hello', 'Goodbye'], answer: 'Thank you', audio_text: 'Thank you' },
      ],
    },
  },
  {
    id: 'en-animals',
    language: 'en',
    level: 'beginner',
    category: 'Animals',
    title: 'Friendly Animals',
    description: 'Learn animal names in English.',
    icon: '🐾',
    order_index: 2,
    content: {
      vocabulary: [
        { id: 'en-a1', word: 'Cat', translation_am: 'ድመት', translation_om: 'Adurree', image_emoji: '🐱', audio_text: 'Cat' },
        { id: 'en-a2', word: 'Dog', translation_am: 'ውሻ', translation_om: 'Saree', image_emoji: '🐶', audio_text: 'Dog' },
        { id: 'en-a3', word: 'Lion', translation_am: 'አንበሳ', translation_om: 'Leenca', image_emoji: '🦁', audio_text: 'Lion' },
        { id: 'en-a4', word: 'Elephant', translation_am: 'ዝሆን', translation_om: 'Arba', image_emoji: '🐘', audio_text: 'Elephant' },
        { id: 'en-a5', word: 'Bird', translation_am: 'ወፍ', translation_om: 'Simbirroo', image_emoji: '🐦', audio_text: 'Bird' },
        { id: 'en-a6', word: 'Fish', translation_am: 'አሳ', translation_om: 'Qurxummii', image_emoji: '🐟', audio_text: 'Fish' },
      ],
      phrases: [
        { id: 'en-ap1', text: 'The cat is small.', translation_en: 'The cat is small.', audio_text: 'The cat is small.' },
        { id: 'en-ap2', text: 'I like dogs.', translation_en: 'I like dogs.', audio_text: 'I like dogs.' },
      ],
      quiz: [
        { id: 'en-aq1', type: 'picture-name', prompt: 'Which animal says "meow"?', options: ['Cat', 'Dog', 'Bird', 'Fish'], answer: 'Cat', image_emoji: '🐱' },
        { id: 'en-aq2', type: 'picture-name', prompt: 'Which one is the lion?', options: ['Lion', 'Elephant', 'Cat', 'Bird'], answer: 'Lion', image_emoji: '🦁' },
      ],
    },
  },
  {
    id: 'en-numbers',
    language: 'en',
    level: 'beginner',
    category: 'Numbers',
    title: 'Numbers 1-10',
    description: 'Count from one to ten.',
    icon: '🔢',
    order_index: 3,
    content: {
      vocabulary: [
        { id: 'en-n1', word: 'One', translation_am: 'አንድ', translation_om: 'Tokko', image_emoji: '1️⃣', audio_text: 'One' },
        { id: 'en-n2', word: 'Two', translation_am: 'ሁለት', translation_om: 'Lama', image_emoji: '2️⃣', audio_text: 'Two' },
        { id: 'en-n3', word: 'Three', translation_am: 'ሶስት', translation_om: 'Sadii', image_emoji: '3️⃣', audio_text: 'Three' },
        { id: 'en-n4', word: 'Four', translation_am: 'አራት', translation_om: 'Afur', image_emoji: '4️⃣', audio_text: 'Four' },
        { id: 'en-n5', word: 'Five', translation_am: 'አምስት', translation_om: 'Shan', image_emoji: '5️⃣', audio_text: 'Five' },
      ],
      phrases: [
        { id: 'en-np1', text: 'I can count to five!', translation_en: 'I can count to five!', audio_text: 'I can count to five!' },
      ],
      quiz: [
        { id: 'en-nq1', type: 'listen-choose', prompt: 'Which number comes after two?', options: ['One', 'Three', 'Five', 'Four'], answer: 'Three', audio_text: 'Three' },
      ],
    },
  },

  // AMHARIC - Beginner
  {
    id: 'am-greetings',
    language: 'am',
    level: 'beginner',
    category: 'Greetings',
    title: 'ሰላምታዎች (Greetings)',
    description: 'Learn friendly greetings in Amharic.',
    icon: '👋',
    order_index: 1,
    content: {
      vocabulary: [
        { id: 'am-g1', word: 'ሰላም', translation_en: 'Hello / Peace', translation_om: 'Akkam', image_emoji: '👋', audio_text: 'ሰላም' },
        { id: 'am-g2', word: 'እንደምን አደርክ?', translation_en: 'Good morning (to a boy)', translation_om: 'Akkam bulte?', image_emoji: '🌅', audio_text: 'እንደምን አደርክ' },
        { id: 'am-g3', word: 'ደህና ሁን', translation_en: 'Goodbye', translation_om: 'Nagaatti', image_emoji: '👋', audio_text: 'ደህና ሁን' },
        { id: 'am-g4', word: 'አመሰግናለሁ', translation_en: 'Thank you', translation_om: 'Galatoomi', image_emoji: '🙏', audio_text: 'አመሰግናለሁ' },
        { id: 'am-g5', word: 'እባክህ', translation_en: 'Please', translation_om: 'Maaloo', image_emoji: '🥺', audio_text: 'እባክህ' },
        { id: 'am-g6', word: 'ስሜ ... ነው', translation_en: 'My name is...', translation_om: 'Maqaan koo ...', image_emoji: '😊', audio_text: 'ስሜ ነው' },
      ],
      phrases: [
        { id: 'am-gp1', text: 'ሰላም! እንዴት ነህ?', translation_en: 'Hello! How are you?', audio_text: 'ሰላም! እንዴት ነህ?' },
        { id: 'am-gp2', text: 'ደህና ነኝ፣ አመሰግናለሁ።', translation_en: 'I am fine, thank you.', audio_text: 'ደህና ነኝ አመሰግናለሁ' },
        { id: 'am-gp3', text: 'ስምህ ማን ነው?', translation_en: 'What is your name?', audio_text: 'ስምህ ማን ነው' },
      ],
      quiz: [
        { id: 'am-gq1', type: 'picture-name', prompt: 'Which word means "Hello"?', options: ['ሰላም', 'ደህና ሁን', 'እባክህ', 'አመሰግናለሁ'], answer: 'ሰላም', image_emoji: '👋' },
        { id: 'am-gq2', type: 'picture-name', prompt: 'How do you say "Thank you"?', options: ['አመሰግናለሁ', 'ሰላም', 'ደህና ሁን', 'እባክህ'], answer: 'አመሰግናለሁ', image_emoji: '🙏' },
      ],
    },
  },
  {
    id: 'am-animals',
    language: 'am',
    level: 'beginner',
    category: 'Animals',
    title: 'እንስሳት (Animals)',
    description: 'Learn animal names in Amharic.',
    icon: '🐾',
    order_index: 2,
    content: {
      vocabulary: [
        { id: 'am-a1', word: 'ድመት', translation_en: 'Cat', translation_om: 'Adurree', image_emoji: '🐱', audio_text: 'ድመት' },
        { id: 'am-a2', word: 'ውሻ', translation_en: 'Dog', translation_om: 'Saree', image_emoji: '🐶', audio_text: 'ውሻ' },
        { id: 'am-a3', word: 'አንበሳ', translation_en: 'Lion', translation_om: 'Leenca', image_emoji: '🦁', audio_text: 'አንበሳ' },
        { id: 'am-a4', word: 'ዝሆን', translation_en: 'Elephant', translation_om: 'Arba', image_emoji: '🐘', audio_text: 'ዝሆን' },
        { id: 'am-a5', word: 'ወፍ', translation_en: 'Bird', translation_om: 'Simbirroo', image_emoji: '🐦', audio_text: 'ወፍ' },
      ],
      phrases: [
        { id: 'am-ap1', text: 'ድመቷ ትንሽ ናት።', translation_en: 'The cat is small.', audio_text: 'ድመቷ ትንሽ ናት' },
      ],
      quiz: [
        { id: 'am-aq1', type: 'picture-name', prompt: 'Which one is "ድመት"?', options: ['ድመት', 'ውሻ', 'ወፍ', 'አንበሳ'], answer: 'ድመት', image_emoji: '🐱' },
      ],
    },
  },
  {
    id: 'am-numbers',
    language: 'am',
    level: 'beginner',
    category: 'Numbers',
    title: 'ቁጥሮች (Numbers)',
    description: 'Count in Amharic.',
    icon: '🔢',
    order_index: 3,
    content: {
      vocabulary: [
        { id: 'am-n1', word: 'አንድ', translation_en: 'One', translation_om: 'Tokko', image_emoji: '1️⃣', audio_text: 'አንድ' },
        { id: 'am-n2', word: 'ሁለት', translation_en: 'Two', translation_om: 'Lama', image_emoji: '2️⃣', audio_text: 'ሁለት' },
        { id: 'am-n3', word: 'ሶስት', translation_en: 'Three', translation_om: 'Sadii', image_emoji: '3️⃣', audio_text: 'ሶስት' },
        { id: 'am-n4', word: 'አራት', translation_en: 'Four', translation_om: 'Afur', image_emoji: '4️⃣', audio_text: 'አራት' },
        { id: 'am-n5', word: 'አምስት', translation_en: 'Five', translation_om: 'Shan', image_emoji: '5️⃣', audio_text: 'አምስት' },
      ],
      phrases: [{ id: 'am-np1', text: 'እስከ አምስት መቁጠር እችላለሁ!', translation_en: 'I can count to five!', audio_text: 'እስከ አምስት መቁጠር እችላለሁ' }],
      quiz: [{ id: 'am-nq1', type: 'picture-name', prompt: 'Which is "ሶስት"?', options: ['አንድ', 'ሁለት', 'ሶስት', 'አራት'], answer: 'ሶስት', image_emoji: '3️⃣' }],
    },
  },

  // AFAAN OROMO - Beginner
  {
    id: 'om-greetings',
    language: 'om',
    level: 'beginner',
    category: 'Greetings',
    title: 'Nagaa Gaafachuu (Greetings)',
    description: 'Learn friendly greetings in Afaan Oromo.',
    icon: '👋',
    order_index: 1,
    content: {
      vocabulary: [
        { id: 'om-g1', word: 'Akkam', translation_en: 'Hello / How are you', translation_am: 'ሰላም', image_emoji: '👋', audio_text: 'Akkam' },
        { id: 'om-g2', word: 'Akkam bulte?', translation_en: 'Good morning', translation_am: 'እንደምን አደርክ?', image_emoji: '🌅', audio_text: 'Akkam bulte' },
        { id: 'om-g3', word: 'Nagaatti', translation_en: 'Goodbye', translation_am: 'ደህና ሁን', image_emoji: '👋', audio_text: 'Nagaatti' },
        { id: 'om-g4', word: 'Galatoomi', translation_en: 'Thank you', translation_am: 'አመሰግናለሁ', image_emoji: '🙏', audio_text: 'Galatoomi' },
        { id: 'om-g5', word: 'Maaloo', translation_en: 'Please', translation_am: 'እባክህ', image_emoji: '🥺', audio_text: 'Maaloo' },
        { id: 'om-g6', word: 'Maqaan koo ...', translation_en: 'My name is...', translation_am: 'ስሜ ... ነው', image_emoji: '😊', audio_text: 'Maqaan koo' },
      ],
      phrases: [
        { id: 'om-gp1', text: 'Akkam! Akkam jirta?', translation_en: 'Hello! How are you?', audio_text: 'Akkam! Akkam jirta?' },
        { id: 'om-gp2', text: 'Nagaa dha, galatoomi.', translation_en: 'I am fine, thank you.', audio_text: 'Nagaa dha, galatoomi.' },
        { id: 'om-gp3', text: 'Maqaan kee eenyu?', translation_en: 'What is your name?', audio_text: 'Maqaan kee eenyu?' },
      ],
      quiz: [
        { id: 'om-gq1', type: 'picture-name', prompt: 'Which word means "Hello"?', options: ['Akkam', 'Nagaatti', 'Maaloo', 'Galatoomi'], answer: 'Akkam', image_emoji: '👋' },
        { id: 'om-gq2', type: 'picture-name', prompt: 'How do you say "Thank you"?', options: ['Galatoomi', 'Akkam', 'Nagaatti', 'Maaloo'], answer: 'Galatoomi', image_emoji: '🙏' },
      ],
    },
  },
  {
    id: 'om-animals',
    language: 'om',
    level: 'beginner',
    category: 'Animals',
    title: 'Bineensota (Animals)',
    description: 'Learn animal names in Afaan Oromo.',
    icon: '🐾',
    order_index: 2,
    content: {
      vocabulary: [
        { id: 'om-a1', word: 'Adurree', translation_en: 'Cat', translation_am: 'ድመት', image_emoji: '🐱', audio_text: 'Adurree' },
        { id: 'om-a2', word: 'Saree', translation_en: 'Dog', translation_am: 'ውሻ', image_emoji: '🐶', audio_text: 'Saree' },
        { id: 'om-a3', word: 'Leenca', translation_en: 'Lion', translation_am: 'አንበሳ', image_emoji: '🦁', audio_text: 'Leenca' },
        { id: 'om-a4', word: 'Arba', translation_en: 'Elephant', translation_am: 'ዝሆን', image_emoji: '🐘', audio_text: 'Arba' },
        { id: 'om-a5', word: 'Simbirroo', translation_en: 'Bird', translation_am: 'ወፍ', image_emoji: '🐦', audio_text: 'Simbirroo' },
      ],
      phrases: [{ id: 'om-ap1', text: 'Adurreen xiqqoo dha.', translation_en: 'The cat is small.', audio_text: 'Adurreen xiqqoo dha.' }],
      quiz: [{ id: 'om-aq1', type: 'picture-name', prompt: 'Which one is "Adurree"?', options: ['Adurree', 'Saree', 'Leenca', 'Arba'], answer: 'Adurree', image_emoji: '🐱' }],
    },
  },
  {
    id: 'om-numbers',
    language: 'om',
    level: 'beginner',
    category: 'Numbers',
    title: 'Lakkoofsota (Numbers)',
    description: 'Count in Afaan Oromo.',
    icon: '🔢',
    order_index: 3,
    content: {
      vocabulary: [
        { id: 'om-n1', word: 'Tokko', translation_en: 'One', translation_am: 'አንድ', image_emoji: '1️⃣', audio_text: 'Tokko' },
        { id: 'om-n2', word: 'Lama', translation_en: 'Two', translation_am: 'ሁለት', image_emoji: '2️⃣', audio_text: 'Lama' },
        { id: 'om-n3', word: 'Sadii', translation_en: 'Three', translation_am: 'ሶስት', image_emoji: '3️⃣', audio_text: 'Sadii' },
        { id: 'om-n4', word: 'Afur', translation_en: 'Four', translation_am: 'አራት', image_emoji: '4️⃣', audio_text: 'Afur' },
        { id: 'om-n5', word: 'Shan', translation_en: 'Five', translation_am: 'አምስት', image_emoji: '5️⃣', audio_text: 'Shan' },
      ],
      phrases: [{ id: 'om-np1', text: 'Hamma shanitti lakkaa\'uu nan danda\'a!', translation_en: 'I can count to five!', audio_text: 'Hamma shanitti lakkaauu nan danda a' }],
      quiz: [{ id: 'om-nq1', type: 'picture-name', prompt: 'Which is "Sadii"?', options: ['Tokko', 'Lama', 'Sadii', 'Afur'], answer: 'Sadii', image_emoji: '3️⃣' }],
    },
  },
];

export function getLessonsForLanguage(lang: SupportedLanguage) {
  return LESSONS.filter((l) => l.language === lang).sort((a, b) => a.order_index - b.order_index);
}

export function getLessonById(id: string) {
  return LESSONS.find((l) => l.id === id);
}
