# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (http://localhost:5173)
npm run build    # TypeScript check + production build
npm run lint     # ESLint
npm run preview  # Preview production build
```

## Architecture

This is a React + TypeScript web app that replicates an iPod 3rd generation audio player using YouTube as the audio source.

### Core Data Flow

```
IPod (main orchestrator)
  ├── Screen (LCD display: input URL or now playing)
  ├── TouchButtons (|◀◀ MENU ▶ ▶▶|)
  ├── ClickWheel (circular gesture detection for volume)
  └── YouTubePlayer (hidden iframe)
```

### Key Integration: YouTube IFrame API

- `YouTubePlayer` loads the YouTube IFrame API dynamically and creates a hidden player
- `useYouTubePlayer` hook exposes all player controls (play, pause, seek, volume)
- Video titles are fetched via YouTube's oEmbed endpoint (no API key required)
- Player state is polled every 500ms during playback

### Click Wheel Gesture Detection

`useClickWheel` hook detects circular mouse/touch gestures:
- Calculates angle from wheel center using `Math.atan2`
- Tracks accumulated rotation delta with configurable sensitivity
- Emits `clockwise`/`counterclockwise` events for volume control

### Global Types

YouTube IFrame API types are declared globally in `src/types/index.ts` within `declare global { namespace YT { ... } }`.
