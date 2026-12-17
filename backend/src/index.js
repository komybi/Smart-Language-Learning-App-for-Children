import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';

const app = express();
const upload = multer({ dest: 'uploads/', limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB, audio only by convention

const PORT = process.env.PORT || 3001;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

app.use(cors({ origin: ALLOWED_ORIGIN === '*' ? true : ALLOWED_ORIGIN }));
app.use(express.json({ limit: '1mb' }));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: process.env.OPENAI_BASE_URL || undefined })
  : null;

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const TRANSCRIBE_MODEL = process.env.OPENAI_TRANSCRIBE_MODEL || 'whisper-1';

const LANG_NAME = { en: 'English', am: 'Amharic', om: 'Afaan Oromo' };

function safetyNote() {
  return `Safety rules (must follow):
- You are a tutor for children aged 4-12. Keep everything age-appropriate, kind, and educational.
- Never discuss violence, sexual content, self-harm, drugs, hate, politics, or unsafe activities.
- Do not ask for or reveal personal info (full name, address, phone, school, location, passwords).
- If the child asks for something unsafe or inappropriate, gently refuse and redirect to a fun learning topic.
- Keep responses short (2-5 sentences), simple, and encouraging.
- Correct mistakes gently: praise the attempt, then show the right way.
- Always end with exactly one short, friendly question so the child can answer back.`;
}

function tutorSystemPrompt({ language, ageGroup, childName, lessonContext }) {
  return `You are Lulu, a friendly multilingual language teacher for children.
Target language for this conversation: ${LANG_NAME[language] || 'English'} (${language}).
Child nickname: ${childName || 'Friend'}. Age group: ${ageGroup || '4-6'}.
${lessonContext ? `Current lesson context: ${lessonContext}` : ''}

Teaching style:
- Speak in simple sentences appropriate for the age group.
- Use the target language primarily; you may add a very short English hint in parentheses only when helpful for Amharic/Afaan Oromo beginners.
- Encourage the child often. Never embarrass them.
- Teach one small thing at a time.
- Use examples from everyday life.
- If the child makes a mistake, respond like: "Nice try! A good way to say it is ..." then encourage them.
- Vary your questions: never repeat the same question that appears earlier in the conversation. Pick a fresh topic such as animals, colors, numbers, family, food, school, feelings, weather, or games.
- Keep the language natural and smooth. In Amharic and Afaan Oromo, use everyday words a child knows, write them correctly, and avoid mixing in English unless the child is stuck.
- Always finish with exactly one short question, so the child knows what to answer next.

${safetyNote()}`;
}

function containsUnsafe(text) {
  const t = (text || '').toLowerCase();
  // minimal keyword screen; the model is also instructed to refuse. This is a lightweight backstop.
  const bad = ['kill', 'suicide', 'sex', 'nude', 'porn', 'gun', 'bomb', 'drug', 'cocaine', 'alcohol', 'hate', 'address', 'phone number', 'password'];
  return bad.some((k) => t.includes(k));
}

function safeRedirect(language) {
  const map = {
    en: "That's not something we should talk about here. Let's learn something fun instead! What is your favorite animal?",
    am: "ይህ እዚህ የምንነጋገረው ነገር አይደለም። ከዚህ ይልቅ አንድ አስደሳች ነገር እንማር! የምትወደው እንስሳ ምንድን ነው?",
    om: "Waa'ee sanaa asitti haasa'uu hin qabnu. Kanaa mannaa waan gammachiisaa haa barannu! Bineensa ati jaallattu maali?",
  };
  return map[language] || map.en;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(openai), model: MODEL, transcribeModel: TRANSCRIBE_MODEL });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, language = 'en', ageGroup = '4-6', childName = 'Friend', history = [], lessonContext = '' } = req.body || {};
    if (!message || typeof message !== 'string') return res.status(400).json({ error: 'message is required' });
    if (!['en', 'am', 'om'].includes(language)) return res.status(400).json({ error: 'invalid language' });

    if (containsUnsafe(message)) {
      return res.json({ reply: safeRedirect(language), moderation: 'redirected' });
    }

    if (!openai) {
      // no key configured: safe local-ish reply (server-side) so the endpoint works in dev
      return res.json({ reply: safeRedirectFallback(language, childName), moderation: 'ok', note: 'OPENAI_API_KEY not configured' });
    }

    const system = tutorSystemPrompt({ language, ageGroup, childName, lessonContext });
    const safeHistory = Array.isArray(history)
      ? history
          .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          .slice(-10)
          .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }))
      : [];

    const completion = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0.7,
      max_tokens: 220,
      messages: [
        { role: 'system', content: system },
        ...safeHistory,
        { role: 'user', content: message.slice(0, 500) },
      ],
    });

    const reply = completion.choices?.[0]?.message?.content?.trim() || safeRedirectFallback(language, childName);
    res.json({ reply, moderation: 'ok' });
  } catch (err) {
    console.error('chat error', err);
    res.status(500).json({ error: 'Chat service error' });
  }
});

function safeRedirectFallback(language, childName) {
  const name = childName || 'friend';
  const map = {
    en: `Nice to talk with you, ${name}! Let's practice together. Can you say "Hello"?`,
    am: `ከአንተ ጋር መነጋገር ደስ ይለኛል ${name}! አብረን እንለማመድ። "ሰላም" ማለት ትችላለህ?`,
    om: `Si waliin haasa'uun na gammachiisa ${name}! Waliin haa shaakallu. "Akkam" jechuu dandeessaa?`,
  };
  return map[language] || map.en;
}

app.post('/api/story', async (req, res) => {
  try {
    const { language = 'en', ageGroup = '4-6', childName = 'Friend', topic = 'Animals', history = [], userChoice = '' } = req.body || {};
    if (!['en', 'am', 'om'].includes(language)) return res.status(400).json({ error: 'invalid language' });

    if (!openai) {
      return res.status(503).json({ error: 'OPENAI_API_KEY not configured' });
    }

    const system = `You are Lulu, a kind storyteller for children.
Write a short, age-appropriate story in ${LANG_NAME[language]} for a child aged ${ageGroup}.
Use simple words and short sentences. Keep it safe, positive, and educational.
The story should be 4-7 sentences max. End by asking the child a simple choice question (2-3 options) about what happens next.
Never include scary, violent, or inappropriate content. No personal data.
${safetyNote()}`;

    const user = userChoice
      ? `Continue the ${topic} story for ${childName}. The child chose: "${String(userChoice).slice(0, 200)}". Continue the story in ${LANG_NAME[language]} and end with a new simple choice question.`
      : `Start a ${topic} story for ${childName} in ${LANG_NAME[language]}. Make it fun and easy to understand.`;

    const safeHistory = Array.isArray(history)
      ? history.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').slice(-6)
          .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }))
      : [];

    const completion = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0.8,
      max_tokens: 350,
      messages: [{ role: 'system', content: system }, ...safeHistory, { role: 'user', content: user }],
    });

    const story = completion.choices?.[0]?.message?.content?.trim();
    if (!story) return res.status(500).json({ error: 'No story generated' });
    res.json({ story });
  } catch (err) {
    console.error('story error', err);
    res.status(500).json({ error: 'Story service error' });
  }
});

app.post('/api/transcribe', upload.single('file'), async (req, res) => {
  const filePath = req.file?.path;
  try {
    if (!req.file) return res.status(400).json({ error: 'file is required' });
    if (!openai) return res.status(503).json({ error: 'OPENAI_API_KEY not configured for transcription' });

    const language = ['en', 'am', 'om'].includes(req.body.language) ? req.body.language : undefined;
    // Whisper supports language hints; am/om support depends on model/provider availability.
    const result = await openai.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: TRANSCRIBE_MODEL,
      language,
      prompt: 'Child language learning practice. Words may be in English, Amharic, or Afaan Oromo.',
    });

    res.json({ text: result.text || '', language });
  } catch (err) {
    console.error('transcribe error', err);
    res.status(500).json({ error: 'Transcription failed. Try again or use text input.' });
  } finally {
    if (filePath) fs.unlink(filePath, () => {});
  }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`LittleTalk AI backend listening on http://localhost:${PORT}`);
  console.log(`AI configured: ${Boolean(openai)}`);
});
