# LittleTalk AI

LittleTalk AI is a child-friendly, AI-powered mobile language learning app built with **React Native + Expo**. It helps children (ages 4?12) practice **English, Amharic (????), and Afaan Oromo** through guided AI conversation, lessons, pronunciation practice, games, and stories.

> This repository contains a working MVP foundation: real navigation, Supabase-ready auth/data layer, a secure backend for AI chat/transcription/story generation, voice recording + playback, and child-safe UI flows.

## What?s included

### Mobile app (Expo / React Native / TypeScript)
- **Onboarding & auth**: welcome flow, parent sign-up/sign-in, parental consent confirmation, child profile creation (nickname/age/avatar/language only).
- **Child profiles**: multiple child profiles per parent, local demo mode when Supabase is not configured.
- **Dashboard**: greeting, daily goal, streak/stars/lessons stats, quick actions, lesson cards.
- **AI Talk (main feature)**: chat UI with Lulu the tutor, voice recording (mic button), backend transcription, AI reply, text-to-speech playback, replay/stop controls, text fallback, language modes (EN/AM/OM), and offline practice fallback when backend is unavailable.
- **Lessons**: structured beginner lessons for all 3 languages (greetings, animals, numbers) with vocabulary cards, listen/repeat, phrase practice, and quizzes.
- **Pronunciation practice**: listen ? record ? transcribe ? friendly feedback (server-side STT).
- **Games**: listen & choose / picture naming / word match / translation challenge / word puzzle (using lesson vocabulary).
- **AI Storytelling**: topic-based story generation with ?what happens next?? choices (backend AI, with local fallback).
- **Progress**: stars, streak, lesson completion, badges.
- **Parent dashboard**: manage profiles, allowed languages, AI/voice toggles, daily time limit, delete child profile/local data.
- **Safety**: no ads, no public chat, no external links in child flows, minimal child data, parent consent, content-safety rules in backend prompt + basic keyword backstop.

### Backend (Node/Express)
- `POST /api/chat` ? child-safe AI tutor replies (OpenAI-compatible).
- `POST /api/transcribe` ? audio transcription (Whisper-compatible).
- `POST /api/story` ? age-appropriate story generation.
- `GET /api/health` ? health/config status.
- API keys stay on the server (never in the mobile app).

### Database (Supabase/Postgres)
- SQL migration with tables for parents, child profiles, lessons, progress, quizzes, conversations, achievements, daily activity, parental settings.
- Row Level Security (RLS) policies so parents can only access their own children?s data.

## Project structure

```text
.
??? app/                          # Expo Router screens
?   ??? _layout.tsx               # Root providers + stack
?   ??? index.tsx                 # Splash / routing
?   ??? (auth)/                   # Welcome, parent auth, profiles, child setup
?   ??? (tabs)/                   # Home, Talk, Learn, Games, Progress, Parent, Settings
?   ??? lesson/[id].tsx           # Lesson detail (vocab + quiz)
?   ??? lesson/pronunciation.tsx  # Pronunciation practice
?   ??? game/[id].tsx             # Learning games
?   ??? story/index.tsx           # AI storytelling
??? src/
?   ??? components/               # Reusable UI (Screen, Card, Button, Progress, etc.)
?   ??? constants/                # Colors, language config
?   ??? contexts/                 # Theme, Auth, Child profile providers
?   ??? data/                     # Sample lesson content (EN/AM/OM)
?   ??? lib/                      # Supabase client, API helper
?   ??? services/                 # AI chat + speech/recording services
?   ??? types/                    # TypeScript types
??? backend/
?   ??? src/index.js              # Express API (chat/transcribe/story)
?   ??? package.json
?   ??? .env.example
??? supabase/
?   ??? migrations/001_init.sql   # Database schema + RLS
??? .env.example                  # Mobile app env vars
??? app.json
??? package.json
??? tsconfig.json
```

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm or yarn
- Expo CLI (via `npx expo`)
- Expo Go app on a physical device (recommended for mic testing) or Android/iOS emulator
- A Supabase project (for real auth/cloud sync)
- An OpenAI API key (or OpenAI-compatible provider) for real AI chat + transcription

## 1) Mobile app setup

```bash
# install dependencies
npm install

# create local env file
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux
```

Edit `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
EXPO_PUBLIC_API_BASE_URL=http://YOUR_COMPUTER_IP:3001
```

Notes:
- For a physical device, use your computer?s LAN IP (not `localhost`) for `EXPO_PUBLIC_API_BASE_URL`.
- If Supabase is not configured, the app runs in **local demo mode** (local profiles/progress stored on device).

Start the app:

```bash
npx expo start
```

Then scan the QR code with Expo Go, or press `a` for Android emulator / `i` for iOS simulator.

## 2) Backend setup (required for real AI voice conversation)

```bash
cd backend
npm install
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux
npm run dev
```

Edit `backend/.env`:

```env
PORT=3001
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
OPENAI_TRANSCRIBE_MODEL=whisper-1
ALLOWED_ORIGIN=*
```

The mobile app calls:
- `POST /api/chat` for tutor replies
- `POST /api/transcribe` for speech-to-text
- `POST /api/story` for story generation

## 3) Supabase setup

1. Create a Supabase project.
2. In the SQL editor, run `supabase/migrations/001_init.sql`.
3. Enable Email auth (or your preferred provider) in Supabase Auth settings.
4. Copy the project URL and anon key into the mobile `.env`.

### Data model (high level)
- `parents` ? parent account linked to `auth.users`
- `child_profiles` ? nickname/age/avatar/language (no full name/phone/location)
- `lessons`, `vocabulary`, `quizzes` ? learning content
- `lesson_progress`, `quiz_results`, `daily_activity` ? progress tracking
- `conversations` ? optional/minimal conversation metadata (can be disabled)
- `achievements`, `child_achievements` ? rewards
- `parental_settings` ? limits and permissions
- RLS policies restrict access to the owning parent.

## Voice & language support notes (important)

- **TTS (speech output)** uses Expo Speech on-device. English is widely available. **Amharic and Afaan Oromo device voices may be unavailable on some devices**; the app falls back gracefully, but you should verify device/OS voice availability for production.
- **STT (speech recognition)** uses the backend `/api/transcribe` (Whisper-compatible). Quality/availability for **Amharic and Afaan Oromo depends on the configured provider/model**. The app includes a text-input fallback when transcription is unavailable.
- For production, evaluate providers for Amharic/Afaan Oromo STT+TTS quality and consider adding a dedicated TTS endpoint with a provider that supports your target languages.

## Safety & privacy

- Parent consent is collected before account creation.
- Child profiles store only nickname, age group, avatar, and language preference.
- No ads, no public chat rooms, no external links in child experiences.
- AI system prompts enforce child-safe, age-appropriate behavior; backend includes a basic unsafe-input redirect backstop.
- Parents can manage allowed languages, AI/voice toggles, daily limits, and delete child profile/local data.
- Do not log or retain raw audio longer than necessary; use secure transport (HTTPS) in production.

## Development scripts

Mobile:
```bash
npm run start
npm run android
npm run ios
npm run web
npm run typecheck
```

Backend:
```bash
cd backend
npm run dev
npm run start
```

## Production / deployment checklist

- [ ] Configure real Supabase Auth (email verification, rate limits).
- [ ] Move all AI keys to backend secrets (never ship in app).
- [ ] Deploy backend over HTTPS (Render/Fly/Railway/etc.) and set `EXPO_PUBLIC_API_BASE_URL`.
- [ ] Verify Amharic/Afaan Oromo STT + TTS quality with chosen providers; add provider-specific TTS if needed.
- [ ] Add server-side moderation/logging policies appropriate for children?s privacy.
- [ ] Add analytics only if privacy-compliant and parent-approved (no ad tracking).
- [ ] Build with EAS (`eas build`) and configure app icons/splash assets.
- [ ] Test on real low-end Android devices, screen readers, and offline scenarios.

## Known MVP limitations

- Lesson content is bundled locally (sample set) and can be moved to Supabase CMS.
- Progress sync is local-first; Supabase sync hooks can be added next.
- Pronunciation scoring is intentionally friendly/approximate (no discouraging technical scores).
- Real-time streaming voice conversation can be upgraded with a streaming STT/TTS pipeline.
