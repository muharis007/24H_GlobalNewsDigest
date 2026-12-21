"use client";

import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import LoadingOverlay from "./components/LoadingOverlay";
import ErrorBanner from "./components/ErrorBanner";

import ZapMe from "./components/ZapMe";
import SearchFilter, { FilterState } from "./components/SearchFilter";
import NewsTicker from "./components/NewsTicker";
import { SentimentLegend } from "./components/SentimentBadge";
import Timeline from "./components/Timeline";
import TrendPanel from "./components/TrendPanel";
import Preferences, { UserPrefs, loadPrefs } from "./components/Preferences";
import NewsChat from "./components/NewsChat";
import { NewsData } from "@/types/news";
import { headlinesToNewsData } from "@/lib/headlines";

// Upper bounds on each request, so a slow backend never leaves the visitor waiting
const CACHE_TIMEOUT_MS = 4_000;
const RSS_TIMEOUT_MS = 10_000;
const SUMMARY_TIMEOUT_MS = 45_000;

const Map = dynamic(() => import("./components/Map"), { ssr: false });

export default function Home() {
  const [data, setData] = useState<NewsData | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchStartedAt, setFetchStartedAt] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showZap, setShowZap] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showTrends, setShowTrends] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [prefs, setPrefs] = useState<UserPrefs>({ favoriteCategories: [], favoriteCountries: [] });
  const [liveStatus, setLiveStatus] = useState<string | null>(null);

  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);
  const [filter, setFilter] = useState<FilterState>({ query: "", category: "all" });
  const [mapMode, setMapMode] = useState<"default" | "heatmap" | "sentiment">("default");

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    setLiveStatus("Checking for cached news...");
    setFetchStartedAt(Date.now());

    try {
      let hasNews = false;

      // Step 1: Check server-side cache first (Redis) — avoids unnecessary RSS + AI calls
      try {
        const cachedRes = await fetch("/api/news/cached", { signal: AbortSignal.timeout(CACHE_TIMEOUT_MS) });
        if (cachedRes.ok) {
          const cachedText = await cachedRes.text();
          const cachedData = JSON.parse(cachedText);
          if (cachedData.countries?.length > 0) {
            setData(cachedData);
            hasNews = true;
            if (cachedData.fresh) return;
          }
        }
      } catch {
        // Cache check failed, proceed with full fetch
      }

      // Step 2: No cached data — fetch RSS feeds
      if (!hasNews) {
        setLiveStatus("Fetching RSS feeds...");
        const rssRes = await fetch("/api/rss", { signal: AbortSignal.timeout(RSS_TIMEOUT_MS) });
        let rssData;
        try {
          const rssText = await rssRes.text();
          rssData = JSON.parse(rssText);
        } catch {
          console.error("[NewsGlobe] RSS response not JSON:", rssRes.status);
          rssData = { error: `Server error (${rssRes.status})`, items: [] };
        }

        if (rssData.error || !rssData.items || rssData.items.length === 0) {
          // Build a diagnostic message from feed results
          const feedInfo = rssData.feedResults
            ? rssData.feedResults.map((f: { source: string; status: string; error?: string }) =>
                `${f.source}: ${f.status}${f.error ? ` (${f.error})` : ""}`
              ).join(", ")
            : rssData.error || "No items returned";
          console.error("[NewsGlobe] RSS failed:", feedInfo);

          const cached = await fetch("/api/news/cached");
          if (cached.ok) {
            const cachedData = await cached.json();
            if (cachedData.countries?.length > 0) {
              setData(cachedData);
              setError("Could not reach news sources. Showing cached data.");
            } else {
              setError("Could not reach news sources. Check your connection.");
            }
          } else {
            setError("Could not reach news sources. Check your connection.");
          }
          return;
        }

        // Show the headlines straight away; AI summaries replace them when ready
        const headlineData = headlinesToNewsData(rssData.items);
        setData((current) => current ?? headlineData);
        setLiveStatus("Showing the latest headlines while AI summaries are prepared...");
      } else {
        setLiveStatus("Showing the latest saved news while it is updated...");
      }

      // Step 3: Get AI summaries, shared between all visitors.
      // The server already falls back to cached results, so if this fails the
      // headlines (or the previous data, on a refresh) stay on screen.
      try {
        const summaryRes = await fetch("/api/summarize", {
          method: "POST",
          signal: AbortSignal.timeout(SUMMARY_TIMEOUT_MS),
        });
        const newsResult = JSON.parse(await summaryRes.text());
        if (!newsResult.countries?.length) {
          throw new Error(newsResult.error || `Empty summary (${summaryRes.status})`);
        }
        setData(newsResult);
        if (newsResult.error) {
          console.warn("[NewsGlobe] Summarize fell back to cache:", newsResult.error);
          setError("AI summaries could not be refreshed. Showing cached data.");
        }
      } catch (err) {
        console.warn("[NewsGlobe] Summarize failed:", err);
        setError("AI summaries are unavailable right now. Showing the latest available news.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      try {
        const cached = await fetch("/api/news/cached");
        if (cached.ok) {
          const cachedData = await cached.json();
          if (cachedData.countries?.length > 0) {
            setData(cachedData);
          }
        }
      } catch {}
      setError(msg);
    } finally {
      setLoading(false);
      setLiveStatus(null);
      setFetchStartedAt(null);
    }
  }, []);


  useEffect(() => {
    fetchNews();

    // Re-fetch every 6 hours while the tab is open
    const SIX_HOURS = 6 * 60 * 60 * 1000;
    const timer = setInterval(fetchNews, SIX_HOURS);

    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectCountry = useCallback((code: string | null) => {
    setSelectedCountry(code);
    if (code) setSidebarOpen(true);
  }, []);

  const storyCount = data?.countries.reduce((sum, c) => sum + c.stories.length, 0) ?? 0;
  const countryCount = data?.countries.length ?? 0;

  const filteredCountries = (data?.countries ?? [])
    .map((c) => {
      const stories = c.stories.filter((s) => {
        if (filter.category !== "all" && s.category !== filter.category) return false;
        if (filter.query) {
          const q = filter.query.toLowerCase();
          return s.headline.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q);
        }
        return true;
      });
      return { ...c, stories };
    })
    .filter((c) => c.stories.length > 0);

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <Header
        updatedAt={data?.updated_at ?? null}
        storyCount={storyCount}
        countryCount={countryCount}
        loading={loading}
        hasNews={!!data && data.countries.length > 0}
        onZap={() => setShowZap(true)}
        onTimeline={() => setShowTimeline(true)}
        onTrends={() => setShowTrends(true)}
        onPrefs={() => setShowPrefs(true)}
      />

      {/* AI Disclaimer */}
      <div className="px-4 py-1.5 text-center shrink-0" style={{ background: "var(--surface2)", borderBottom: "1px solid var(--border)" }}>
        <p className="font-data text-[9px] uppercase tracking-[0.1em]" style={{ color: "var(--text-dim)" }}>
          {data?.unsummarized
            ? "Showing original headlines, sorted by country automatically -- Follow the links for full stories."
            : "Content is generated using AI and may contain inaccuracies -- Verify important information with original sources."}
        </p>
      </div>

      {/* Headlines are up; summaries still loading */}
      {loading && data && liveStatus && <ErrorBanner type="info" message={liveStatus} />}

      {/* Error Banner */}
      {error && !loading && (
        <ErrorBanner
          type={error.includes("Showing") ? "warning" : "error"}
          message={error}
          dismissible
          onDismiss={() => setError(null)}
        />
      )}

      {/* Breaking News Ticker */}
      {data && <NewsTicker countries={data.countries} />}

      {/* Search & Filter */}
      {data && data.countries.length > 0 && (
        <SearchFilter filter={filter} onChange={setFilter} />
      )}

      <div className="flex flex-1 overflow-hidden relative">
        {/* Map area with newspaper frame */}
        <div className="flex-1 relative">
          {/* Map title overlay */}
          <div className="absolute top-0 left-0 right-0 z-30 text-center pointer-events-none py-2">
            <span className="font-data text-[9px] uppercase tracking-[0.2em] px-3 py-1" style={{ background: "color-mix(in srgb, var(--bg) 70%, transparent)", color: "var(--text-dim)" }}>
              Global Coverage Map
            </span>
          </div>
          <Map
            countries={filteredCountries}
            selectedCountry={selectedCountry}
            onSelectCountry={(code) => handleSelectCountry(code)}
            heatmapMode={mapMode === "heatmap"}
            sentimentMode={mapMode === "sentiment"}
          />

          {/* Map mode toggles */}
          {data && data.countries.length > 0 && (
            <div className="absolute top-3 left-3 z-40 flex gap-1">
              {(["default", "heatmap", "sentiment"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setMapMode(mode)}
                  className="font-data text-[10px] px-3 py-2 md:px-2.5 md:py-1 transition-colors min-h-[36px] md:min-h-0"
                  style={
                    mapMode === mode
                      ? { background: "var(--accent)", color: "var(--bg)", fontWeight: "bold" }
                      : { background: "color-mix(in srgb, var(--surface) 90%, transparent)", color: "var(--text-dim)", border: "1px solid var(--border)" }
                  }
                >
                  {mode === "default" ? "Default" : mode === "heatmap" ? "Heatmap" : "Sentiment"}
                </button>
              ))}
            </div>
          )}

          {/* Sentiment legend */}
          {mapMode === "sentiment" && data && <SentimentLegend />}

          {loading && !data && <LoadingOverlay status={liveStatus} startedAt={fetchStartedAt ?? undefined} />}

          {/* Mobile sidebar toggle */}
          {data && (
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden absolute bottom-4 right-4 z-40 font-display font-bold text-xs px-5 py-3 shadow-lg min-h-[44px]"
              style={{ background: "var(--accent)", color: "var(--bg)" }}
            >
              {sidebarOpen ? "Hide" : `${countryCount} Countries`}
            </button>
          )}
        </div>

        {/* Sidebar */}
        <div
          className={`
            ${sidebarOpen ? "translate-y-0" : "translate-y-full"}
            lg:translate-y-0
            fixed lg:static bottom-0 left-0 right-0 lg:bottom-auto
            h-[70vh] lg:h-auto
            w-full lg:w-[340px]
            z-50 lg:z-auto
            transition-transform duration-300 ease-in-out
            shrink-0
          `}
        >
          {/* Mobile grab handle */}
          <div
            className="lg:hidden flex flex-col items-center pt-2 pb-1"
            style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}
          >
            <div className="grab-handle" />
            <span className="font-data text-[10px] mt-1" style={{ color: "var(--text-dim)" }}>Swipe or tap to dismiss</span>
          </div>
          <Sidebar
            countries={filteredCountries}
            selectedCountry={selectedCountry}
            onSelectCountry={handleSelectCountry}
            favoriteCountries={prefs.favoriteCountries}
            unsummarized={data?.unsummarized}
          />
        </div>
      </div>

      {/* Footer credit */}
      <div className="px-4 py-1.5 text-center shrink-0" style={{ background: "var(--surface2)", borderTop: "1px solid var(--border)" }}>
        <p className="font-data text-[10px] tracking-[0.05em]" style={{ color: "var(--text-dim)" }}>
          Designed & Built by <span style={{ color: "var(--accent)" }}>Muhammad Haris</span>
        </p>
      </div>

      {/* Zap Me overlay */}
      {showZap && (
        data ? (
          <ZapMe news={data} onClose={() => setShowZap(false)} />
        ) : (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center" style={{ background: "color-mix(in srgb, var(--bg) 95%, transparent)" }}>
            <div className="text-center">
              <p className="font-serif-body text-sm mb-4" style={{ color: "var(--text-dim)" }}>No news data available yet.</p>
              <button onClick={() => setShowZap(false)} className="font-data text-sm hover:opacity-70 transition-opacity" style={{ color: "var(--accent)" }}>Close</button>
            </div>
          </div>
        )
      )}
      {/* Timeline overlay */}
      {showTimeline && (
        <Timeline onClose={() => setShowTimeline(false)} />
      )}
      {/* Trends overlay */}
      {showTrends && (
        data ? (
          <TrendPanel countries={data.countries} onClose={() => setShowTrends(false)} />
        ) : (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center" style={{ background: "color-mix(in srgb, var(--bg) 95%, transparent)" }}>
            <div className="text-center">
              <p className="font-serif-body text-sm mb-4" style={{ color: "var(--text-dim)" }}>No news data available yet.</p>
              <button onClick={() => setShowTrends(false)} className="font-data text-sm hover:opacity-70 transition-opacity" style={{ color: "var(--accent)" }}>Close</button>
            </div>
          </div>
        )
      )}
      {/* Preferences overlay */}
      {showPrefs && (
        <Preferences
          availableCountries={(data?.countries ?? []).map((c) => c.name).sort()}
          onClose={() => setShowPrefs(false)}
          onSave={setPrefs}
        />
      )}
      {/* Chat overlay */}
      {showChat && (
        data ? (
          <NewsChat news={data} onClose={() => setShowChat(false)} />
        ) : (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center" style={{ background: "color-mix(in srgb, var(--bg) 95%, transparent)" }}>
            <div className="text-center">
              <p className="font-serif-body text-sm mb-4" style={{ color: "var(--text-dim)" }}>No news data available yet.</p>
              <button onClick={() => setShowChat(false)} className="font-data text-sm hover:opacity-70 transition-opacity" style={{ color: "var(--accent)" }}>Close</button>
            </div>
          </div>
        )
      )}
      {/* Floating chat button */}
      {data && data.countries.length > 0 && !showChat && (
        <button
          onClick={() => setShowChat(true)}
          className="fixed bottom-6 right-6 z-[9000] w-12 h-12 shadow-lg flex items-center justify-center font-data text-xs font-bold transition-colors hover:opacity-80"
          style={{ background: "var(--accent)", color: "var(--bg)" }}
          title="Ask the News"
        >
          ASK
        </button>
      )}
    </div>
  );
}
