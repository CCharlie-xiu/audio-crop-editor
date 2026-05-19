# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

音频版裁剪 — a web-based audio editor that transcribes audio, lets users select text segments, and crops audio to keep only selected segments.

## Architecture

```
client/    — React 19 + Vite 6 + TypeScript + Tailwind CSS v4
server/    — Python FastAPI backend
```

- **Client**: Vite dev server runs on `:5173`, proxies `/api` to backend `:8000`
- **Server**: FastAPI with `uvicorn app.main:app --reload --port 8000`

## Common Commands

```bash
# Client dev
cd client && npm run dev

# Server dev
cd server && uvicorn app.main:app --reload --port 8000

# Client build
cd client && npm run build

# Server deps install
cd server && pip install -r requirements.txt
```

## Key Dependencies

- **wavesurfer.js** — audio waveform visualization with RegionsPlugin
- **OpenAI Whisper API** — speech-to-text transcription
- **FFmpeg** — audio cropping (aselect filter for non-contiguous segments)

## Important Notes

- Server requires `OPENAI_API_KEY` in `server/.env`
- FFmpeg must be installed on the system for audio cropping
- In-memory task store (tasks expire after 30 minutes)
