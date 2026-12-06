# LangLen — Zero-to-Hero Language Learning PWA

**LangLen** is a minimalist, Duolingo-inspired Progressive Web App (PWA) for learning **Japanese (日本語)** and **English** from **Zero to Hero** — combining playful bite-sized games, interactive Campaign Stories, a Hiragana & Katakana Alphabet Studio, daily XP goals, quests, and streak rewards.

## Features

- **Zero → Hero Structured Roadmap**:
  - Progress visually across 4 mastery stages: **Zero → Explorer → Converser → Hero**.
  - **Japanese (`日本語`)**: Starts from absolute zero with the 5 pure Hiragana vowels (`あいうえお`) and K/S rows, advancing through greetings, Tokyo cafes, stations, verbs, Katakana street signs, and Hero invitations.
  - **English**: Starts from zero sentence building blocks (`I am / This is / What & Where`), advancing through greetings, dining, travel, storytelling tenses, phrasal verbs, and idioms.
- **Hiragana & Katakana Alphabet Studio**:
  - All 46 Hiragana (`あ`–`ん`) and 46 Katakana (`ア`–`ン`) with Latin romaji, switcher (`Hiragana | Katakana | Both`), example words, and tap-to-play Japanese audio.
- **Daily Hiragana Spark Popup (Japanese Only)**:
  - Once per daily visit in Japanese mode, an optional 5-second pop-up invites you to guess one Hiragana character (skip anytime with zero penalty, or answer right to earn **+15 XP & +5 Gems**).
- **12 Interactive Campaign Story Episodes**:
  - **Japanese**: *Lenny's Tokyo to Kyoto Adventure* (6 playable chapters from Narita Airport to Kamo River sunset).
  - **English**: *The World Traveler's Chronicle* (6 playable chapters from a London hotel morning to a Hero rooftop celebration).
- **Daily Record, Score & Streak**:
  - Customizable Daily XP Goal (`30`, `50`, or `100 XP`), **7-Day Daily XP Chart**, **14-Day Streak Calendar**, **Streak Freeze** auto-protection, **3 Daily Quests**, and session history.
- **Offline-First Installable PWA**:
  - Custom PNG icons, Web App Manifest, and Workbox service worker caching via `vite-plugin-pwa`.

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

- **XSS Prevention**: All dynamic UI is rendered via React JSX auto-escaping; zero `dangerouslySetInnerHTML`, zero `innerHTML`, and zero native `alert()`/`confirm()`/`prompt()` dialogs.
- **Content Security Policy & Headers**: Strict CSP meta policy (`default-src 'self'; script-src 'self'; object-src 'none'; form-action 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Permissions-Policy`.
- **Defensive Persistence**: `localStorage` state is validated and clamped via `sanitizeState()` before hydration.
- **Local Binding**: Dev and preview servers bind exclusively to `127.0.0.1`.
