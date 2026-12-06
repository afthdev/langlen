# LangLen — Minimalist Language Learning PWA

**LangLen** is a minimalist, game-like Progressive Web App (PWA) for learning **Japanese (日本語)** and **English** effortlessly — inspired by Duolingo's playful progression, tactile feedback, daily XP goals, quests, and streak rewards, crafted with a calm, distraction-free UI.

## Features

- **Two Curated Languages**: Switch anytime between **Japanese** (`日本語`, with toggleable Romaji hints + 46-character interactive Hiragana Soundboard) and **English** (natural conversation, cafe/travel, phrasal verbs, and idioms).
- **Playful, Game-Like Lesson Engine**:
  - Winding stepping-stone Learning Path across structured Units with bite-sized lessons.
  - **5 Interactive Exercise Types**: Choice Cards, Duolingo-style Word-Bank Sentence Tiles, Pair Rush Matching, Listen & Choose (with normal + slow turtle playback via Web Speech API), and Mini-Chat Dialogues.
  - Live **Combo Multiplier**, tactile 3D buttons, synthesized Web Audio chimes, gentle mastery retry queue, and non-punishing **Heart Refill Practice**.
- **Daily Record, Score & Streak**:
  - Customizable Daily XP Goal ring (`30`, `50`, or `100 XP`).
  - **Streak Counter**, Best Streak, **14-Day Streak Calendar**, **7-Day Daily XP Chart**, and **Streak Freeze** auto-protection.
  - **3 Daily Quests** with claimable Gem & XP rewards, plus Recent Session history.
- **Practice Arena**:
  - **Word Blitz** rapid-fire vocabulary rounds.
  - **Interactive Phrasebook** with instant search and spoken audio playback.
- **Installable Offline-First PWA**:
  - Full Web App Manifest, custom generated PNG icons, and Workbox service worker caching via `vite-plugin-pwa`.

## Commands

```bash
npm install
npm run icons      # Generate PWA icons
npm run dev        # Start local dev server on http://127.0.0.1:5174
npm run test       # Run Vitest unit & UI tests
npm run build      # Typecheck + production PWA build
npm run preview    # Preview production build on http://127.0.0.1:4174
```

## Security Verification

- **XSS Prevention**: All dynamic content is rendered via React JSX auto-escaping; zero `dangerouslySetInnerHTML`, zero `innerHTML`, and zero native `alert()`/`confirm()`/`prompt()` dialogs.
- **Content Security Policy & Headers**: Strict CSP meta policy (`default-src 'self'; script-src 'self'; object-src 'none'; form-action 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Permissions-Policy` locking down camera/microphone/geolocation.
- **Defensive Persistence**: All `localStorage` state is strictly validated and clamped via `sanitizeState()` before hydration.
- **Local Binding**: Both dev and preview servers bind exclusively to `127.0.0.1`.
