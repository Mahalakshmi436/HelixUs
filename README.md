# HelixUs

Private two-person nutrition, food diary, and activity-tracking mobile application built with React Native, Expo, and TypeScript.

## Prerequisites

- Node.js (tested on v24.12.0)
- npm (tested on 11.6.2)
- Android Studio / emulator or Expo Go on Android/iOS

## Setup

```bash
npm install
cp .env.example .env
```

## Run the App

```bash
npm start
npm run android
npm run ios
npm run web
```

## Local Checks

```bash
npm run typecheck
npm run lint
```

## Project Structure

- `index.ts` — Expo root entry point
- `App.tsx` — Root application shell
- `src/constants/` — Design tokens and app constants
- `src/components/` — Reusable UI primitives
- `src/features/` — Feature modules (reserved for upcoming milestones)
- `src/hooks/` — Shared React hooks
- `src/services/` — External/backend service adapters
- `src/stores/` — Client state stores
- `src/types/` — Shared TypeScript types
- `src/utils/` — Pure calculation and formatting helpers
