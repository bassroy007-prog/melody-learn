# Melody Learn

A React Native / Expo app that helps children learn textbook content by listening to it sung as a melody — in their parent's own voice.

## What it does

1. **Scan** a textbook page with the phone camera
2. **AI extracts** the key sentences
3. **Learn** — the app reads each sentence back in melody mode (pitched, slow), reading mode (word-by-word highlight), or in a recorded parent voice (Mom / Dad)
4. **Practice** — fill-in-the-blank exercises with melody hints
5. **Quiz** — 5-question MCQ to confirm retention
6. **Track** — parent dashboard with accuracy charts, voice usage, and weekly reports

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Expo 56 · React Native 0.85.3 |
| Language | TypeScript |
| Navigation | React Navigation v6 (native stack + bottom tabs) |
| Audio / TTS | expo-speech · expo-av |
| Gradients | expo-linear-gradient |
| Icons | @expo/vector-icons (Ionicons) |
| State | React Context (AppContext) |

## Design system

- **Primary**: Electric Indigo `#5B4FE9`
- **Accent**: Teal `#10B981` · Coral `#F43F5E` · Amber `#F59E0B`
- **Background**: `#FAFBFF`
- Gradient heroes on every main screen: indigo `#5B4FE9 → #7C6CF0 → #A89AF8`
- Glassmorphism frosted pills inside gradients: `rgba(255,255,255,0.18)` bg + `rgba(255,255,255,0.28)` border
- White content cards with subtle shadow (`elevation: 2–3`) and `1px` tertiary border

## Screens

| Screen | Description |
|---|---|
| **HomeScreen** | Daily streak, last lesson card, quick-start grid |
| **ScanScreen** | Camera viewfinder with scan beam, single/multi page mode |
| **ProcessScreen** | Animated 3-step processing (OCR → sentences → melody) |
| **LearnScreen** | Sentence card + melody/reading/normal/mom/dad modes + playback controls |
| **PracticeScreen** | Melody-hinted fill-in-the-blank exercises |
| **QuizScreen** | 5-question MCQ with animated feedback |
| **FeedbackScreen** | Session results: accuracy, stars, words to review |
| **StreakScreen** | Celebration screen with confetti + streak milestones |
| **ProfileScreen** | Child profile, stats, settings shortcut |
| **ParentScreen** | Dashboard: accuracy charts, bar chart, subject breakdown, voice usage |
| **PaywallScreen** | Premium upgrade (₹99/month, 7-day trial) |
| **ReferralScreen** | Invite 2 parents → earn 1 free week |
| **ShareScreen** | Share a learning moment card to WhatsApp / Instagram |
| **VoiceRecScreen** | Record Mom's / Dad's voice sample (20 s) for AI cloning |
| **SettingsScreen** | Speed, notifications, voice management |

## LearnScreen — melody mode

The core experience. Melody mode plays the **exact scanned sentence** at a high pitch (1.18×) and slow rate (0.40×) so it sounds sung. The sentence appears in a single white card with a purple left-border accent. A small animated bars indicator appears during playback.

Other modes:
- **Reading** — word-by-word highlight as TTS reads at 0.72× speed
- **Normal** — natural speech playback
- **Mom / Dad** — AI-synthesized in the recorded parent voice (Premium)

All modes advance through sentences automatically and can be navigated with prev / next / repeat controls.

## Voice cloning (Premium)

Parents record a 20-second voice sample in `VoiceRecScreen`. The sample is sent to ElevenLabs and the returned voice ID is stored locally. All subsequent lesson playback in "Mom" or "Dad" mode uses that cloned voice.

## Getting started

```bash
npm install
npx expo start
```

Requires Expo Go on device or an Android / iOS simulator.

## HTML prototype

`Melody Learn/melody_learn_14screens_complete.html` — standalone single-file prototype of all 14 screens. Open in any browser; uses the Web Speech API for live TTS/melody playback.

## Folder structure

```
src/
  constants/    Colors.ts · Data.ts (SENTS, QUIZ)
  context/      AppContext.tsx  (streak, global state)
  screens/      one file per screen
  services/     voiceService.ts · notificationService.ts
  hooks/        useNotifications.ts
  state/        voiceProfiles.ts
  types/        navigation.ts
```

## Roadmap

- [ ] Real OCR via Google Vision / AWS Textract
- [ ] ElevenLabs voice cloning API integration
- [ ] Offline sentence cache
- [ ] Push notifications for daily practice reminders
- [ ] AI performance evaluation (record yourself, get fluency score)
