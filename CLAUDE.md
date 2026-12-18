# Raoprime Talk - Project Architecture & Operational Guide for Claude Code

Welcome to **Raoprime Talk**, an end-to-end multi-persona AI communication and medical consultation application built across Web and Native Android.

## Project Structure
- **Web App (Vite + React + TypeScript + Tailwind CSS)**: Root directory (`.`).
  - `src/` & components: Main Web UI (`App.tsx`, `components/TextChat.tsx`, `components/VideoCall.tsx`, `components/VoiceChat.tsx`, `components/AstroBirthDetailsPanel.tsx`).
  - `constants.ts`: Complete catalog of Personas, system prompts, voices, and limits.
  - `services/`:
    - `chatStorage.ts`: IndexedDB local chat cache & history storage.
    - `cloudSyncService.ts`: Firestore cloud syncing & cross-device backup.
    - `conversationMemory.ts`: Formats recent messages for live call injection and turn storage.
    - `deepSeekClient.ts`: Direct streaming client for DeepSeek-backed personas.
    - `groupRouter.ts`: Multi-member AI Council group orchestration & keyword responder picker.
- **Android App (Native Kotlin + Jetpack Compose + OkHttp WebSocket)**:
  - Path: `C:\Users\DELL\.gemini\antigravity\scratch\raoprime-talk-android`
  - Core files:
    - `data/PersonaCatalog.kt`: Kotlin mirror of all personas, system instructions, and defaults.
    - `data/ChatRepository.kt`: SQLite Room/SQLite storage for messages, calls, and documents.
    - `service/GeminiLiveCallManager.kt`: Real-time bidirectional WebSockets for live voice/video calls.
    - `ui/RaoprimeViewModel.kt`: Central state manager for chats, calls, and settings.
    - `ui/screens/ConversationScreen.kt`: Chat UI, input bar, and persona actions.

## Key Active Personas
- **Astro Baba** (`astro_baba`): Vedic Jyotishi Acharya (Brihat Parashara Hora Shastra, Dasha, Gochar). Pinned #1 by default with gold badge.
- **Cyber Master** (`cyber_master`): Cybersecurity & physical defense mastermind.
- **Dark Master** (`dark_master`): DeepSeek-powered principal systems architect (120 messages/day limit).
- **Inspector Vikram** (`inspector_vikram`): Indian Police SHO investigator.

## Common Operational Commands

### 1. Web Commands
- Typecheck: `npx tsc --noEmit`
- Run Web unit tests: `node --experimental-strip-types --test tests/astroBaba.test.ts tests/groupRouter.test.ts`
- Build for production: `npm run build`

### 2. Android Commands (Run from `..\raoprime-talk-android`)
- Run tests & build release APK:
  `.\gradlew.bat testDebugUnitTest assembleRelease --no-daemon`
- Output APK location: `app\build\outputs\apk\release\app-release.apk`
