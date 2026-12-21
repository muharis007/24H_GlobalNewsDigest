import { Country, NewsData, Story } from "@/types/news";
import type { RawHeadline } from "@/lib/rss";
import { findCountries, getCountry } from "@/lib/countries";
import { SOURCE_HOME } from "@/lib/sources";

/** Works out which country a headline is about without AI, or null if it is unclear. */
export function detectCountry(item: RawHeadline): string | null {
  return findCountries(item.title)[0] ?? findCountries(item.description)[0] ?? SOURCE_HOME[item.source] ?? null;
}

/** A story exactly as its source published it. */
export function toRawStory(item: RawHeadline): Story {
  return {
    headline: item.title,
    summary: item.description,
    source: item.source,
    category: "other",
    link: item.link || undefined,
  };
}

export function groupByCountry(entries: { code: string; story: Story }[]): Country[] {
  const byCode = new Map<string, Country>();
  for (const { code, story } of entries) {
    const info = getCountry(code);
    if (!info) continue;
    if (!byCode.has(code)) byCode.set(code, { name: info.name, code, stories: [] });
    byCode.get(code)!.stories.push(story);
  }
  return Array.from(byCode.values());
}

/** Groups raw RSS headlines by country, for display while AI summaries are pending or unavailable. */
export function headlinesToNewsData(items: RawHeadline[]): NewsData {
  const entries: { code: string; story: Story }[] = [];
  for (const item of items) {
    const code = item.title ? detectCountry(item) : null;
    if (code) entries.push({ code, story: toRawStory(item) });
  }
  return { countries: groupByCountry(entries), updated_at: new Date().toISOString(), unsummarized: true };
}

const MAX_PER_COUNTRY = 4;

/**
 * Picks which headlines to summarise. Headlines are taken one country at a time, up to a
 * maximum each, so a heavily covered country cannot crowd out the rest of the world. A
 * third of the places are kept for second and later stories from the busiest countries.
 */
export function selectHeadlines(items: RawHeadline[], limit: number): RawHeadline[] {
  const groups = new Map<string, RawHeadline[]>();
  for (const item of items) {
    if (!item.title || !item.link) continue;
    const key = detectCountry(item) ?? `unknown:${item.source}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const ordered = Array.from(groups.values()).sort((a, b) => b.length - a.length);

  const selected: RawHeadline[] = [];
  for (let round = 0; round < MAX_PER_COUNTRY; round++) {
    const roundLimit = round === 0 ? Math.ceil((limit * 2) / 3) : limit;
    for (const group of ordered) {
      if (selected.length >= limit) return selected;
      if (selected.length >= roundLimit) break;
      if (group[round]) selected.push(group[round]);
    }
  }
  return selected;
}
