<div align="center">
  <img src="public/icon-192.png" width="96" height="96" alt="Raoprime Talk Logo" />
  <h1>Raoprime Talk</h1>
  <p><strong>Real-time AI voice, video, virtual workspace, and multi-expert chat platform.</strong></p>
  <p>
    <a href="https://raoprime-talk.pages.dev">Live Web App</a> ·
    <a href="https://github.com/raoprime/raoprime-talk/releases/latest">Download Android APK (v4.8)</a> ·
    <a href="https://github.com/raoprime/raoprime-talk/issues">Report an Issue</a>
  </p>
</div>

---

## Overview

**Raoprime Talk** is a cross-platform AI conversation hub built for fast, natural communication across Web (React/Vite/Cloudflare Pages) and native Android (Jetpack Compose/Kotlin). It combines specialized AI expert personas, multi-model routing (Gemini & DeepSeek), low-latency live audio/video calling, a shared Virtual Mode workspace, and an interactive classroom whiteboard (**Ekta Live Board**).

## Key Features

- **Specialized AI Rooms & Personas** — Organized rooms for Study & Exams, Health & Fitness, Tech & Cyber, Career & Money, Law & Rights, Astrology, and Life & Friends.
- **Multi-Provider AI Routing** — Supports **Gemini** (including Live Audio/Video WebSocket streaming) and **DeepSeek** models with per-persona configuration and fallback chains.
- **Live Audio & Video Calls** — Real-time bidirectional voice calls with a dedicated fast WebSocket client (`connectTimeout: 8s`, `pingInterval: 15s`, parallel handshake, `5.5s` setup timeout with automatic model fallback).
- **Redesigned Audio Call Stage** — Soft ambient halo, speaking-reactive portrait ring, live voice state chip, 11-bar waveform, crisp stacked Live Captions, and a frosted-glass capsule control dock.
- **Virtual Mode (Together Spaces)** — Shared workspace rooms with background scenes, document sharing, and conversational review.
- **Ekta Live Board** — Interactive animated whiteboard for step-by-step grammar lessons, highlights, hints, and quizzes.
- **In-App Android Updates** — Automatic manifest check against Cloudflare Pages (`public/android/version.json`) with APK download and install flow.
- **Bring Your Own Key (BYOK)** — Users supply their own API keys locally; no credentials are committed to the repository.

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Web Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Framer Motion |
| **AI & Realtime** | Google Gemini Live API (`@google/genai` & WebSocket), DeepSeek API |
| **State & Storage** | Firebase 12, IndexedDB (`idb`) |
| **Mobile Wrapper / Assets** | Capacitor 8 (Android & iOS), native Kotlin/Compose Android app (`v4.8`, Build `50`) |
| **Hosting & Distribution** | Cloudflare Pages (`raoprime-talk.pages.dev`) + GitHub Releases |

## Project Structure

```text
raoprime-talk/
├── components/           # React UI components (VoiceChat, VideoCall, LiveCaptionsBox, EktaLiveBoard, etc.)
├── context/              # Live session & app state contexts
├── services/             # Gemini, DeepSeek, live config, and classroom storage services
├── public/android/       # Published Android APK and version.json update manifest
├── docs/                 # Architecture, design, and QA notes
├── App.tsx               # Main application shell
├── types.ts              # Shared TypeScript types
├── constants.ts          # Persona & room definitions
└── wrangler.toml         # Cloudflare configuration
```

## Getting Started (Web)

### Prerequisites

- **Node.js** 18+

### Installation

```bash
git clone https://github.com/raoprime/raoprime-talk.git
cd raoprime-talk
npm install
```

### Run Locally

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Type-check:

```bash
npx tsc --noEmit
```

*(You can enter your Gemini or DeepSeek API key directly inside the app under **Settings → AI connections**, or configure `GEMINI_API_KEY` in `.env.local` for local development.)*

## Android Release

The latest compiled Android APK is distributed via both:

- **GitHub Releases:** [v4.8 (Build 50)](https://github.com/raoprime/raoprime-talk/releases/tag/v4.8)
- **Live Update Feed:** `https://raoprime-talk.pages.dev/android/version.json`

## License

Copyright © Raoprime. All rights reserved unless otherwise noted.
