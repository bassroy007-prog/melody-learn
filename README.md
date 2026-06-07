# 🎵 Melody Learn

> **Scan a textbook page. Hear it as a song — in Mom's voice. Never forget it.**

Melody Learn is a children's educational app that turns any textbook page into a singable melody using AI. Kids scan a page, the app writes Twinkle-style lyrics, then walks them through learning modes, practice, and a quiz — all set to music.

**USP — Mom's Voice:** parents record their own voice for each sentence once. Kids can then switch to "Mom mode" and hear the lesson sung by their actual mother — uniquely motivating and emotionally resonant for young learners.

Built with **Expo 56 + React Native**, runs on **Android and iOS**.

---

## How it works

```
📷 Scan page  →  🤖 AI writes lyrics  →  🎵 Learn by singing  →  ✏️ Practice  →  ✅ Quiz
```

1. **Scan** — point the camera at any textbook page (single or multi-page)
2. **Process** — OCR extracts the text; AI generates 4-line melody lyrics per sentence
3. **Learn** — choose Melody, Reading, Normal, or **Mom's Voice** mode. A unified sentence + melody card shows the exact textbook sentence alongside its sing-along lyrics. A collapsible **Scanned Page** panel shows the full paragraph with the active sentence highlighted in amber
4. **Practice** — Full Melody · 3-Sentence Group (learn → record → AI evaluation) · Repeat & Record · Fill-in-blank · Speed Quiz
5. **Quiz** — 5 MCQs with hints; wrong answers show an explanation before moving on
6. **Feedback** — accuracy/fluency/confidence scores with confetti and a word-by-word breakdown
7. **Share** — one-tap share card to WhatsApp or Instagram

---

## Mom's Voice — the USP

Children learn best when they hear a familiar, trusted voice. Mom's Voice lets parents record their own audio for each lesson sentence. Once set up, kids can switch to **Mom mode** in LearnScreen and hear every sentence sung by their actual parent.

**Flow:**
1. Parent opens **Profile → Mom's Voice card** → taps "Start"
2. **VoiceRec** guides through all 5 sentences one by one — showing the exact text + melody reference
3. Parent records, listens back, and saves each clip
4. A pink progress bar tracks completion (e.g. 3/5)
5. In **LearnScreen**, a `💕 Mom` mode button appears; it shows a count badge when recordings are ready
6. Kids hear the recording played back in real-time via `expo-av`; app falls back gracefully if a sentence hasn't been recorded yet

Recorded URIs are kept in an in-memory module store (`src/state/momVoice.ts`) — fast and zero-latency for the app session. In production this would persist to `AsyncStorage` or a cloud backend.

---

## Screens

### Core flow
| Screen | What it does |
|---|---|
| **Home** | Greeting, daily streak badge, recent lessons, quick-scan CTA |
| **Scan** | Dark camera UI with animated scan beam, single/multi mode, gallery access |
| **Process** | 4-step AI processing animation: OCR → Melody → Quiz → Voice |
| **Learn** | 4 modes: Melody · Reading · Normal · **Mom's Voice**. Unified sentence+melody card. Collapsible Scanned Page panel (tap any sentence to jump) |
| **Practice** | 5 tabs: Full Melody · 3-Sentence Group (record + AI eval) · Repeat & Record · Fill-in-blank · Speed Quiz |
| **Feedback** | Animated metric bars, word breakdown (well done vs. needs work), confetti |
| **Quiz** | 5 MCQs, hint on wrong answer, colour-coded progress dots |

### Profile & social
| Screen | What it does |
|---|---|
| **Profile** | Stats grid, Mom's Voice setup card (per-sentence progress), other voice selection |
| **Parent Dashboard** | Daily/weekly/all-time charts, subject accuracy, voice usage |
| **Voice Record** | Mom records her voice for each of the 5 sentences — dot progress, melody reference, playback before saving |
| **Streak** | Bouncing flame, milestone badges (3d/7d/14d/30d), reward card |
| **Share** | Stats card with Stars · Accuracy · Streak for social sharing |
| **Referral** | Invite code, invite progress, "invite 2 → get 1 week free" |

### Settings & monetisation
| Screen | What it does |
|---|---|
| **Premium Paywall** | Feature comparison, ₹99/month, upgrade animation |
| **Settings** | ElevenLabs API key, audio toggles, reading speed, notifications |

---

## Navigation structure

```
NavigationContainer
└── Stack.Navigator
    ├── MainTabs (BottomTabNavigator)
    │   ├── Home
    │   ├── Learn
    │   ├── Practice
    │   └── Profile
    ├── Scan          ← slide_from_bottom
    ├── Process
    ├── Feedback      ← slide_from_bottom
    ├── Quiz
    ├── Parent
    ├── VoiceRec
    ├── Share         ← slide_from_bottom
    ├── Paywall       ← slide_from_bottom
    ├── Settings
    ├── Streak        ← slide_from_bottom
    └── Referral
```

---

## Tech stack

| Package | Version | Purpose |
|---|---|---|
| `expo` | ~56.0.9 | Build toolchain, OTA updates |
| `react-native` | 0.85.3 | Cross-platform UI |
| `@react-navigation/native` | ^7.2.5 | Navigation container |
| `@react-navigation/bottom-tabs` | ^7.16.2 | Tab bar |
| `@react-navigation/native-stack` | ^7.16.0 | Stack screens |
| `expo-speech` | ~56.0.3 | TTS melody playback |
| `expo-av` | ~15.1.6 | Audio recording (Mom's Voice) + playback |
| `expo-secure-store` | ~56.0.4 | Encrypted API key storage |
| `expo-linear-gradient` | ~56.0.4 | Gradient UI elements |
| `@expo/vector-icons` | ^15.0.2 | Ionicons icon set |
| `react-native-safe-area-context` | ~5.7.0 | Safe area insets |
| `react-native-screens` | 4.25.2 | Native screen optimisation |

No charting library — bar charts are plain `View` components sized by percentage.  
No animation library — everything uses React Native's built-in `Animated` API.

---

## Getting started

**Requirements:** Node.js 18+, npm or yarn, [Expo Go](https://expo.dev/go) on your phone.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npx expo start

# 3. Open on device
#    Android: scan QR with Expo Go
#    iOS:     scan QR with Camera app → open in Expo Go
```

To run on a local emulator/simulator:
```bash
npx expo start --android   # requires Android Studio + AVD
npx expo start --ios       # requires Xcode (macOS only)
```

Type-check without running:
```bash
npx tsc --noEmit
```

---

## Optional: AI voice with ElevenLabs

By default the app uses the device's built-in TTS via `expo-speech`. For a higher-quality AI voice:

1. Get a free API key at [elevenlabs.io](https://elevenlabs.io)
2. Open **Settings** in the app → paste the key into the API key field → tap **Save**
3. The key is stored with `expo-secure-store` and never sent anywhere except ElevenLabs

---

## Melody TTS parameters

The built-in melody mode cycles through 4 pitch/rate/pause values per word to create a sing-song effect:

| Word position (mod 4) | Pitch | Rate | Post-word pause |
|---|---|---|---|
| 0 | 1.15 | 0.40 | 350 ms |
| 1 | 0.88 | 0.38 | 380 ms |
| 2 | 1.22 | 0.42 | 340 ms |
| 3 | 0.82 | 0.36 | 420 ms |

---

## Project structure

```
melody-learn/
├── App.tsx                     # Root navigator (stack + tabs)
├── src/
│   ├── constants/
│   │   ├── Colors.ts           # Design tokens
│   │   └── Data.ts             # Sample lesson, quiz questions, voice prompts
│   ├── types/
│   │   └── navigation.ts       # RootStackParamList + TabParamList
│   ├── state/
│   │   └── momVoice.ts         # In-memory store for Mom's recorded voice URIs
│   ├── components/
│   │   ├── ConfettiPiece.tsx   # Animated falling confetti particle
│   │   └── WaveBar.tsx         # Animated audio wave bar
│   └── screens/                # One file per screen (15 total)
```

---

## Color palette

| Token | Hex | Used for |
|---|---|---|
| `purple` `#7C6FE0` | ![#7C6FE0](https://placehold.co/12x12/7C6FE0/7C6FE0.png) | Primary actions, active tab, CTAs |
| `teal` `#1D9E75` | ![#1D9E75](https://placehold.co/12x12/1D9E75/1D9E75.png) | Success, correct answers, streaks |
| `coral` `#D85A30` | ![#D85A30](https://placehold.co/12x12/D85A30/D85A30.png) | Wrong answers, warnings |
| `amber` `#EF9F27` | ![#EF9F27](https://placehold.co/12x12/EF9F27/EF9F27.png) | Streak badges, premium highlights |
| `pink` `#D4537E` | ![#D4537E](https://placehold.co/12x12/D4537E/D4537E.png) | Accents, voice recording UI |
