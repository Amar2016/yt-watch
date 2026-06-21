# yt-watch

**Paste a YouTube link. An AI watches the whole video — audio *and* what's on screen — and hands you readable notes.**

Not a transcript dump. Most "summarize a YouTube video" tools just scrape the captions, so they miss everything visual: the slides, the code on screen, the demo the narrator is pointing at. `yt-watch` hands the video to Google's Gemini, which actually *watches* it at one frame per second — so the notes include what was **shown**, not just what was said.

It runs entirely on your own machine with your own free API key. Nothing is hosted, nothing is logged, your key never leaves your computer.

```
┌─ paste url ─────────────────────────────┐   →   TL;DR + timestamped key points + tags
│ youtube.com/watch?v=…           [ ▶ ]   │       (readable notes, copy as Markdown)
└─────────────────────────────────────────┘
```

Every key point is **timestamped** — click one to jump straight to that moment in an embedded player and rewatch without leaving the page. The player follows you as you scroll, docking to a corner so the notes stay readable.

---

## What it costs

You bring your own Gemini key, so the cost is yours — and it's tiny:

| | |
|---|---|
| A ~30-minute video | **≈ 6¢** at paid rates |
| Google's free tier | **8 hours of YouTube per day, free** |

For normal use you'll never leave the free tier. The math: Gemini tokenizes video at ~100 tokens/sec on the low-resolution setting (the default here), and `gemini-2.5-flash` input is $0.30 per million tokens.

**Public videos only** — Gemini can't watch private or unlisted ones.

---

## Run it locally (5 minutes)

You need [Node.js](https://nodejs.org) 18+ installed. Then:

**1. Clone and install**

```bash
git clone https://github.com/Amar2016/yt-watch.git
cd yt-watch
npm install
```

**2. Get a free Gemini API key**

- Go to **https://aistudio.google.com/apikey**
- Sign in with a Google account
- Click **Create API key** → pick or create a project
- Copy the key

**3. Add your key**

```bash
cp .env.example .env
```

Open `.env` and paste your key:

```
GEMINI_API_KEY=your-key-here
```

The key lives only in this file on your machine. It's gitignored — it can't be committed by accident.

**4. Run it**

```bash
npm run dev
```

Open **http://localhost:3000**, paste a YouTube URL, hit Watch.

---

## How it works

```
browser  →  /api/watch (your localhost)  →  Gemini API  →  notes
            reads GEMINI_API_KEY from .env
```

1. The page sends the URL to a small API route running on your own machine.
2. That route reads your key from `.env` (server-side — the key is never exposed to the browser) and calls Gemini with the YouTube URL as a `fileData` part.
3. Gemini watches the video (audio + visuals, 1 fps) and returns structured notes — each key point tagged with the timestamp where it appears. The page renders them next to an embedded player you can seek by clicking any timestamp.

Because the API route runs locally, **your key never touches the internet except to talk to Google.** No proxy, no server of mine, no telemetry.

## Configuration

Optional, in `.env`:

```bash
GEMINI_MODEL=gemini-2.5-flash   # any video-capable Gemini model
GEMINI_RESOLUTION=low           # low (~6¢/video, default) | default (~3× cost, denser visuals)
```

Use `default` resolution for visually dense videos (fast code demos, packed slides) where the extra frames are worth it.

## Why local-only (and not a hosted site)

A hosted version would mean either baking in *my* API key (I'd pay for everyone's usage) or proxying *your* key through my server (you'd have to trust me with it). Local-only sidesteps both: it's your key, your machine, your cost, fully auditable. The engine is ~130 lines; the rest is one page and a tiny API route — clone it and read it.

## Tech

Next.js (App Router) · TypeScript · Tailwind CSS. No database, no auth, no tracking.

---

Built by [Amar](https://github.com/Amar2016), in public.

MIT licensed. See [LICENSE](./LICENSE).
