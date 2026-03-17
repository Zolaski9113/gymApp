# Solo Leveling Fitness App

A production-grade cross-platform mobile fitness app built with React Native + Expo, inspired by Solo Leveling progression systems.

## Stack

- React Native (Expo SDK 54)
- TypeScript
- React Navigation (Bottom Tabs)
- Zustand for app state
- Expo SQLite for offline-first local data
- Expo Linear Gradient + custom theme tokens
- Animated API + Reanimated-ready setup

## Product Vision

The app turns training into an RPG progression loop:

- Complete workouts and quests for XP
- Level up to increase stats
- Use a quest log for daily objectives
- Build and run weekly plans manually or with auto-generation

## Architecture

Clean modular architecture with clear boundaries:

- `src/core`: design system, constants, DB bootstrapping
- `src/data`: repository layer (all SQLite read/write logic)
- `src/features`: feature modules grouped by use-case/screen
- `src/navigation`: app navigation composition
- `src/store`: global state + business rules (XP, level-ups, quest rewards)
- `src/types`: shared domain models

### Why this scales

- Repository pattern isolates storage from UI
- Domain models are explicit and typed
- Business rules centralized in one store for testability
- SQLite schema is structured for backend sync migration later

## Folder Structure

```text
gymApp/
  App.tsx
  index.ts
  babel.config.js
  src/
    core/
      constants/gameConfig.ts
      db/
        client.ts
        migrations.ts
        seed.ts
      theme/theme.ts
      ui/
        GlowCard.tsx
        LevelUpModal.tsx
        PrimaryButton.tsx
        QuestTaskRow.tsx
        RpgProgressBar.tsx
        Screen.tsx
    data/
      repositories.ts
    features/
      dashboard/DashboardScreen.tsx
      exercises/ExercisesScreen.tsx
      planner/PlannerScreen.tsx
      profile/ProfileScreen.tsx
      programs/programGenerator.ts
      quests/QuestsScreen.tsx
      workout/WorkoutScreen.tsx
    navigation/
      AppNavigator.tsx
    store/
      useAppStore.ts
    types/
      models.ts
```

## UI/UX Design Plan

### Visual direction

- Dark tactical base (`#05080f` and `#0c1320`)
- Cyan-blue glow accents (`#34d1ff`, `#6880ff`)
- Futuristic typography using Orbitron
- RPG-inspired card hierarchy and progress bars

### Interaction design

- XP feedback on quest/exercise completion
- Level-up modal with animated scale/fade
- Quest completion states with clear rewards
- Fast action loops (single-tap increment and completion)

### Mobile layout strategy

- Bottom tab navigation for key gameplay loops
- Scroll-safe cards for dense information
- Responsive card spacing and wrapped chips

## Implemented Features

1. Daily quests (pushups/situps/squats/run) with progress and completion XP.
  Automatic daily reset scheduler runs on app bootstrap via persisted day key.
2. Exercise database with search and muscle-group filtering.
3. Weekly planner with manual assignment and generator output.
4. Workout tracking with complete-exercise actions and XP rewards.
5. Program generator supporting 3/4/5/6 day plans and split styles.
6. RPG leveling engine with stat increases and level-up animation.
7. Solo-style themed UI system and reusable components.
8. Installable Expo app setup for Android and iOS.
9. Progress analytics with 7-day XP chart and bodyweight trend chart.
10. Personal records tracking with best reps and best volume per exercise.
11. Live ExerciseDB integration with preview images, API-backed metadata, and automatic fallback to the local catalog.

## Extra Features Included

- Starter achievement system UI
- Workout history feed
- Streak field integrated in profile model
- Bodyweight field in profile model (ready for full input UI)

## Future Backend Sync Preparation

Current schema and repositories are sync-ready:

- Entity IDs are explicit and stable
- Store logic is deterministic and can be replayed
- Can add `updated_at`, `server_id`, `sync_status` columns without breaking UI contracts

Recommended next phase:

1. Move ExerciseDB calls behind a backend proxy so the RapidAPI key is never shipped in the Expo client.
2. Add conflict strategy (last-write-wins or event sourcing).
3. Introduce queue-based offline sync worker.

## Live ExerciseDB Setup

The app now supports a live ExerciseDB catalog for all exercise cards and details.

1. Subscribe to the ExerciseDB RapidAPI plan.
2. Create a `.env` file in the project root.
3. Add your public Expo variables:

```bash
EXPO_PUBLIC_EXERCISEDB_API_KEY=your_rapidapi_key_here
EXPO_PUBLIC_EXERCISEDB_PROXY_URL=
EXPO_PUBLIC_EXERCISEDB_MEDIA_BASE_URL=
EXPO_PUBLIC_EXERCISEDB_USE_CANARY=false
```

Notes:

- `EXPO_PUBLIC_EXERCISEDB_PROXY_URL` is the preferred production mode. Point it to your own backend proxy and keep the API key server-side.
- `EXPO_PUBLIC_EXERCISEDB_API_KEY` enables direct RapidAPI access for quick testing only.
- `EXPO_PUBLIC_EXERCISEDB_MEDIA_BASE_URL` is optional and only needed if your API plan returns relative media filenames instead of absolute image URLs.
- `EXPO_PUBLIC_EXERCISEDB_USE_CANARY=true` can be used for short evaluation without a key, but the public canary is aggressively rate-limited.
- When the API is unavailable or not configured, the app falls back to the local SQLite exercise catalog.
- ExerciseDB hobby usage requires attribution; the app surfaces that when the live catalog is active.
- `EXPO_PUBLIC_` variables are embedded in the app bundle. For production, use a server-side proxy instead of shipping a real RapidAPI key in the client.

## Exercise Video Preview

- The exercise detail hero now shows the static display photo first.
- Tapping the hero starts the motion preview video inline.
- The preview autoplays in mute, loops continuously, shows no playback controls, and stops only when the user leaves the screen.

## Proxy Backend

The workspace now includes a minimal Node proxy in [proxy/server.mjs](proxy/server.mjs).

1. Copy [proxy/.env.example](proxy/.env.example) to `proxy/.env`.
2. Put your private RapidAPI key in `EXERCISEDB_API_KEY`.
3. Run `npm run proxy`.
4. In the app `.env`, set `EXPO_PUBLIC_EXERCISEDB_PROXY_URL=http://YOUR_MACHINE_IP:8787/api/v1`.

The proxy only forwards safe ExerciseDB GET endpoints and keeps the secret out of the Expo bundle.

## Run Locally

```bash
npm install
npm run start
```

Then open on:

- Android emulator/device (`a` in Expo CLI)
- iOS simulator/device (macOS required for simulator)

## Build Installable App

Use EAS Build:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android
eas build --platform ios
```

This produces installable binaries (`.apk/.aab` and iOS archive builds).

## Notes

- The live ExerciseDB integration uses in-memory caching only and avoids persistent storage of API content.
- Daily quest reset currently manual-ready via repository method; wire this to app-open/day-change logic in next iteration.
