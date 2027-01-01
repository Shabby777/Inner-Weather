# Inner Weather

A local-first, private mental-health check-up app built with **React Native (Expo SDK 58)**, **Expo Router**, and **TypeScript**.

## Features

- **Guided Daily Check-In** (`/check-in`): 4-step weather metaphor check-in covering inner sky condition (8 weather states), Mood / Energy / Stress (1–5), optional sleep hours, starter + custom context tags, and an optional reflection note.
- **Trends & Patterns** (`/trends`): 7 / 14 / 30-day SVG trend chart with toggleable series, Monday-first monthly weather calendar with day drill-down, sky frequency bars, and local tag/sleep insight cards.
- **Grounding & Coping Toolkit** (`/toolkit`):
  - **Breathing Space** (`/toolkit/breathing`): Animated halo guiding Box (4-4-4-4), Calm Unwind (4-6), and Deep Rest (4-7-8) with optional haptics and Reduced Motion support.
  - **5-4-3-2-1 Grounding** (`/toolkit/grounding`): Step-by-step sensory check-in with optional journal save.
  - **Quick Journal** (`/toolkit/journal`): Gentle rotating prompts, free-form writing, and local reflection history.
- **India Support & Crisis Resources** (`/support`): Always-accessible helplines (**Tele-MANAS `14416` / `1800-891-4416`**, **Vandrevala Foundation `+91 9999 666 555`**, **iCALL `022-25521111`**, **Emergency `112`**).
- **Local-First Privacy & Backup** (`/settings`): `expo-sqlite` (WAL mode) on iOS/Android, `localStorage` fallback on web, versioned JSON export/import (`merge` or `replace`), optional local daily reminder (`expo-notifications`, off by default), System / Light / Dark appearance, and double-confirmed data wipe.

> Inner Weather is a personal self-reflection and wellness check-in app. It is not a medical device, does not diagnose or treat any condition, and is not an emergency crisis service.

## Getting Started

```bash
npm install
npx expo start
```

- **Mobile (Expo Go)**: Scan the QR code with Expo Go on iOS or Android.
- **Web**: Press `w` or run `npm run web`.

## Scripts

```bash
# Type-check
npx tsc --noEmit

# Unit tests (analytics, backup validation/merge, repository)
npm test -- --watchAll=false

# Static web build
npx expo export --platform web
```
