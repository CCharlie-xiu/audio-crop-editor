# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

音频版裁剪 — a client-only web-based audio editor. Upload audio, play to mark keep segments, skip unwanted parts, then crop and download.

## Architecture

```
client/    — React 19 + Vite 6 + TypeScript + Tailwind CSS v4
server/    — (optional) Python FastAPI backend
```

The core workflow is fully client-side. Server is optional (for AI transcription).

## Common Commands

```bash
cd client && npm run dev      # Dev server :5173
cd client && npm run build    # Production build → client/dist/
```

## Key Dependencies

- **wavesurfer.js** — audio waveform with RegionsPlugin
- **FFmpeg.wasm** — client-side audio cropping via WebAssembly
  - Loads core from unpkg CDN on first use (cached after)

## Important Notes

- The app is fully client-side (no backend needed)
- FFmpeg.wasm loads ~30MB WASM from CDN on first crop (one-time)
- Server directory contains optional FastAPI backend with faster-whisper for AI transcription
