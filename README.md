# VidsGrab

A modern, production-ready single-page web app to download videos from **YouTube** and **Instagram** — built with Next.js 14, TypeScript, Tailwind CSS, and shadcn/ui.

---

## Folder Structure

```
vidsgrab/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── youtube/
│   │   │   │   ├── route.ts              # POST — fetch video info + formats
│   │   │   │   └── download/
│   │   │   │       └── route.ts          # GET — stream file download
│   │   │   └── instagram/
│   │   │       ├── route.ts              # POST — fetch media info + formats
│   │   │       └── download/
│   │   │           └── route.ts          # GET — proxy/stream download
│   │   ├── fonts/                        # Local font files
│   │   ├── globals.css                   # Tailwind + dark theme variables
│   │   ├── layout.tsx                    # Root layout (dark mode, metadata)
│   │   └── page.tsx                      # Single-page entry point
│   ├── components/
│   │   ├── ui/                           # shadcn/ui primitives
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── sonner.tsx
│   │   ├── AdSlot.tsx                    # ★ Ad placeholder component (4 slots)
│   │   ├── ClientToaster.tsx             # Toast notifications
│   │   ├── Footer.tsx                    # Footer + Ad Slot 4
│   │   ├── FormatCard.tsx                # Download format card
│   │   ├── Header.tsx                    # Top header with logo
│   │   ├── HomePage.tsx                  # Main page orchestrator + Ad Slot 1
│   │   ├── InstagramSection.tsx          # Instagram downloader UI
│   │   ├── LoadingState.tsx              # Skeleton loading UI
│   │   ├── PlatformToggle.tsx            # YouTube / Instagram toggle
│   │   ├── RecentHistory.tsx             # localStorage recent links
│   │   ├── UrlInput.tsx                  # URL input + paste button
│   │   └── YouTubeSection.tsx            # YouTube downloader UI
│   └── lib/
│       ├── format-utils.ts               # URL validation, file size helpers
│       ├── instagram.ts                  # Instagram fetch + scrape logic
│       ├── storage.ts                    # localStorage recent downloads
│       ├── types.ts                      # Shared TypeScript types
│       ├── utils.ts                      # cn() utility
│       └── ytdlp.ts                      # yt-dlp wrapper (YouTube + IG)
├── .env.example                          # Environment variable template
├── components.json                       # shadcn/ui config
├── next.config.mjs                       # Next.js config (image domains)
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## Prerequisites

| Requirement | Purpose |
|---|---|
| **Node.js 18+** | Run the Next.js app |
| **yt-dlp** | Fetch video metadata and stream downloads |
| **ffmpeg** (optional) | Better format merging for some YouTube videos |

### Install yt-dlp

```bash
# macOS
brew install yt-dlp

# or via pip
pip install yt-dlp

# Linux (Debian/Ubuntu)
sudo apt install yt-dlp
# or: pip install yt-dlp
```

Verify installation:

```bash
yt-dlp --version
```

---

## Run Locally

```bash
# 1. Navigate to project
cd vidsgrab

# 2. Install dependencies
npm install

# 3. Configure yt-dlp path (if not in PATH)
cp .env.example .env.local
# Edit .env.local and set YT_DLP_PATH if needed:
# YT_DLP_PATH=/Users/you/Library/Python/3.9/bin/yt-dlp

# 4. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production build (local)

```bash
npm run build
npm start
```

---

## Deploy

### Recommended: VPS / Docker (Railway, Render, Fly.io, DigitalOcean)

> **Important:** Vercel serverless functions do **not** include `yt-dlp` by default. For full YouTube + Instagram download support, deploy to a platform where you can install system dependencies.

#### Option A — Railway / Render (Docker)

1. Create a `Dockerfile`:

```dockerfile
FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 python3-pip ffmpeg \
    && pip3 install yt-dlp --break-system-packages \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
```

2. Push to GitHub and connect to Railway or Render.
3. Set environment variable: `YT_DLP_PATH=yt-dlp`

#### Option B — Vercel (frontend only, limited backend)

Vercel can host the UI, but **YouTube downloads require yt-dlp on the server**. Without a custom Docker runtime, the `/api/youtube` route will return a 503 error. Instagram scraping may work partially via the HTML fallback.

If you still want to deploy the UI to Vercel:

```bash
npm i -g vercel
vercel
```

Or connect your GitHub repo at [vercel.com](https://vercel.com) and import the project.

#### Option C — VPS (Ubuntu)

```bash
# On your server
git clone <your-repo-url> vidsgrab
cd vidsgrab
npm install
pip install yt-dlp
npm run build

# Run with PM2
npm i -g pm2
pm2 start npm --name vidsgrab -- start
pm2 save
```

Put Nginx in front for HTTPS and set `proxy_read_timeout 300s` for large downloads.

---

## Adding Google AdSense

Ad slots are clearly marked in the codebase. Replace the placeholder content inside each `<AdSlot>` component.

| Slot ID | Location | File |
|---|---|---|
| `header-banner` | Below header, above toggle buttons | `src/components/HomePage.tsx` |
| `pre-input-banner` | Between toggles and input box | `YouTubeSection.tsx` / `InstagramSection.tsx` |
| `post-results-banner` | Below download results | `YouTubeSection.tsx` / `InstagramSection.tsx` |
| `footer-banner` | Footer area | `src/components/Footer.tsx` |

### Example: paste AdSense code in `AdSlot.tsx`

Open `src/components/AdSlot.tsx` and replace the placeholder `<div>` with your ad code:

```tsx
{/* AD SLOT: Header Banner — paste below */}
<ins
  className="adsbygoogle"
  style={{ display: "block" }}
  data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
  data-ad-slot="1234567890"
  data-ad-format="auto"
  data-full-width-responsive="true"
/>
```

For dynamic ad loading, add the AdSense script in `src/app/layout.tsx`:

```tsx
<Script
  async
  src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
  crossOrigin="anonymous"
  strategy="afterInteractive"
/>
```

---

## API Endpoints

### `POST /api/youtube`

```json
{ "url": "https://www.youtube.com/watch?v=VIDEO_ID" }
```

Returns video title, thumbnail, duration, channel, and available formats.

### `GET /api/youtube/download?url=...&formatId=...&title=...`

Streams the video/audio file directly to the browser.

### `POST /api/instagram`

```json
{ "url": "https://www.instagram.com/reel/SHORTCODE/" }
```

Returns media preview and download options (video, photo, carousel items).

### `GET /api/instagram/download?url=...&formatId=...&itemId=...&title=...&ext=...`

Proxies or streams the Instagram media file to the browser.

---

## Features

- Single-page app — no redirects to third-party sites
- YouTube videos, Shorts, and audio (MP3) downloads via yt-dlp
- Instagram Reels, videos, photos, and carousel support
- Dark mode UI with responsive mobile layout
- Loading spinners and toast error/success notifications
- Copy/paste URL button
- Recent downloads history (last 5 links, localStorage)
- 4 non-intrusive ad slots ready for AdSense
- Legal disclaimer in footer

---

## Legal Disclaimer

This tool is for **personal use only**. Please respect copyright laws and the terms of service of YouTube and Instagram.