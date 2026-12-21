# NewsGlobe

**24-Hour Global News Intelligence Dashboard**

A news monitoring platform that aggregates RSS feeds from international sources, uses an open-weight LLM (Llama 3.3 on Cloudflare Workers AI) to categorize, summarize, and analyze sentiment, then plots everything on an interactive world map with a newspaper-inspired UI.

Built with Next.js 14, TypeScript, Leaflet, Tailwind CSS, and Upstash Redis.

**Live:** [24-h-global-news-digest.vercel.app](https://24-h-global-news-digest.vercel.app/)

---

## Features

### Core
- **Interactive World Map** — Countries appear as pulsing dots sized by story count. Click to drill into stories. Three visualization modes: default, heatmap, and sentiment overlay.
- **Multi-Source RSS Aggregation** — Pulls headlines from 15 outlets across every region in parallel, with a 24-hour recency filter.
- **AI-Powered Analysis** — Llama 3.3 categorizes stories by country and topic (conflict, politics, economy, sports, tech, health), flags breaking news, and labels sentiment.
- **Hallucination Checks** — Headlines, sources and links always come from the feed. A summary containing a number, name or quote that is not in its source is replaced with the source's own text.
- **Balanced World Coverage** — Stories are picked country by country, so a heavily covered country cannot crowd out the rest.
- **One Refresh for Everyone** — Visitors share a cached digest, so AI use does not grow with page views.
- **Light & Dark Theme** — Full theme toggle with CSS custom properties. Light mode uses warm parchment tones; dark mode uses navy/slate with cyan accents. Map tiles automatically adapt via CSS filter inversion.

### News Consumption
- **Breaking News Ticker** — Auto-scrolling marquee highlights breaking stories across all sources.
- **Search & Filter** — Full-text headline/summary search and colored category pill filters.
- **Sentiment Analysis** — Per-story and per-country sentiment indicators (positive / negative / neutral) with a dedicated map sentiment overlay and legend.
- **Speed Reading (Zap Me)** — Full-screen auto-scrolling briefing organized by category and country. Conflict zones prioritized. Adjustable speed (1x / 1.5x / 2x), pause/play, keyboard controls (Space / Escape), progress bar, and read time estimate.
- **Trends Dashboard** — Category distribution bars, top 8 countries tag cloud, and trending keyword extraction (NLP-lite with stopword filtering).
- **News Timeline** — Historical snapshots captured on every fetch (up to 12 retained), displayed on a vertical timeline with timestamps and story counts.

### AI Features
- **AI Chat (Ask the News)** — Q&A grounded in the current digest, with unsupported answers withheld. Ask questions like "What's happening in Pakistan?" and get answers grounded in today's headlines.
- **Multi-Language Translation** — Translate any story into Urdu, Arabic, French, Spanish, or Chinese.
- **Text-to-Speech** — Listen to stories using the browser's SpeechSynthesis API.

### Sharing & Personalization
- **Share** — Share stories via the Web Share API (mobile) or copy to clipboard with AI disclaimer.
- **Personalization** — Save favorite categories and countries. Favorites are sorted to the top with a star indicator.

### Infrastructure
- **Upstash Redis Caching** — Shared server-side cache via Upstash Redis. 24-hour fresh TTL with 7-day expiry. Stale data served as fallback on API errors. All devices/browsers see the same cached data.
- **Vercel Cron Jobs** — Automatic background news refresh (configured for once a day) so the cache stays fresh without requiring a visitor to trigger it.
- **Graceful Degradation** — Stale cache fallback on errors, per-feed resilience via `Promise.allSettled`, original headlines when AI is unavailable, and story deduplication.
- **Responsive Design** — Mobile sidebar (bottom sheet with grab handle), hamburger menu, and touch-friendly map controls.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 3.4 |
| Map | Leaflet, OpenStreetMap tiles (configurable) |
| AI | Llama 3.3 70B (summaries, chat) and Gemma 4 (translation) on Cloudflare Workers AI (free plan) |
| Cache | Upstash Redis |
| RSS | rss-parser |
| Streaming | Server-Sent Events (ReadableStream) |
| TTS | Web SpeechSynthesis API |
| Sharing | Web Share API |
| Hosting | Vercel (with Cron Jobs) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A free [Cloudflare](https://developers.cloudflare.com/workers-ai/get-started/rest-api/) account ID and Workers AI API token
- An [Upstash Redis](https://upstash.com/) database (free tier)

### Installation

```bash
git clone https://github.com/muharis007/24H_GlobalNewsDigest.git
cd 24H_GlobalNewsDigest
npm install
```

### Configuration

Create a `.env.local` file in the project root:

```
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_workers_ai_token
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel

1. Push to GitHub
2. Import the repo at [vercel.com](https://vercel.com)
3. Add the following environment variables in project settings:
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_API_TOKEN`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
4. Deploy — the cron job (`vercel.json`) will be automatically registered

> **Note:** The Vercel Hobby (free) plan only allows daily cron jobs, and deployments fail if `vercel.json` asks for more. On Pro, you can use a schedule such as `0 */6 * * *`.

---

## Project Structure

```
app/
  page.tsx                  Main client component (state, fetch logic, layout)
  layout.tsx                Root layout with fonts, metadata, and ThemeProvider
  globals.css               Tailwind config, Leaflet overrides, animations, theme styles
  contexts/
    ThemeContext.tsx         Light/dark theme provider with CSS custom properties
  api/
    news/
      route.ts              REST endpoint: returns the shared digest
      stream/route.ts       SSE endpoint: the same digest as a stream
      cached/route.ts       Returns cached data from Redis (ignores freshness)
    rss/route.ts            Raw RSS feed fetcher with per-feed diagnostics
    summarize/route.ts      Returns the shared digest, refreshing it if stale
    chat/route.ts           Chat: question + news context → LLM
    translate/route.ts      Translation via LLM (5 languages)
    timeline/route.ts       Returns snapshot metadata for timeline view
    cron/route.ts           Vercel Cron handler for background news refresh
  components/
    Map.tsx                 Leaflet map (default, heatmap, sentiment modes)
    Sidebar.tsx             Country list + story detail panel
    Header.tsx              Newspaper-style masthead with controls
    StoryCard.tsx           Story card with share, listen, translate actions
    NewsTicker.tsx          Breaking news scrolling ticker
    SearchFilter.tsx        Text search + category pill filters
    SentimentBadge.tsx      Sentiment indicator + map legend
    LoadingOverlay.tsx      Floating status bar with rotating messages
    ZapMe.tsx               Full-screen speed reading overlay
    TrendPanel.tsx          Category distribution + countries + keywords
    Timeline.tsx            Historical snapshot timeline
    Preferences.tsx         Favorite categories/countries settings
    NewsChat.tsx            Chat overlay
    EmptyState.tsx          Shown when no data loaded
    ErrorBanner.tsx         Dismissible error/warning/info banner
lib/
  sources.ts                News feeds by region
  rss.ts                    Parallel RSS fetcher (7s timeout, resilient)
  headlines.ts              Country detection and balanced selection
  digest.ts                 Builds, verifies and shares the digest
  grounding.ts              Checks AI text against its source
  llm.ts                    Cloudflare Workers AI client
  cache.ts                  Upstash Redis cache (5h fresh, 7-day expiry, refresh lock, snapshots)
  countries.ts              Names, coordinates and search terms (199 countries and territories)
types/
  news.ts                   TypeScript interfaces (Story, Country, NewsData, etc.)
  css.d.ts                  CSS module type declarations
vercel.json                 Cron job configuration (daily)
```

---

## How It Works

1. **Cron or visitor triggers a fetch** — Vercel Cron runs the pipeline automatically (once a day). If the cache has expired when a user visits, the client triggers it instead.
2. **Cache-first loading** — On page load, the client checks `/api/news/cached` for existing Redis data. If found, it's displayed instantly with no API calls.
3. **RSS aggregation** — If no cache exists, 15 RSS feeds are fetched in parallel with per-feed error isolation.
4. **AI summarization** — A balanced set of headlines is sent to the model in small parallel batches. Each answer is matched to its source by ID and checked before use.
5. **Caching & storage** — Parsed results are stored in Upstash Redis (5h fresh, 7-day expiry) and a snapshot is pushed to the timeline history.
6. **Map rendering** — Countries appear as pulsing dots on the Leaflet map. Click to explore stories in the sidebar.
7. **On-demand AI** — Chat, translation, and TTS features use the LLM or browser APIs when the user requests them.

---

## License

MIT

---

Built by **Muhammad Haris**
