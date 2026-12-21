import { Country, NewsData } from "@/types/news";
import type { RawHeadline } from "@/lib/rss";

// Place names and demonyms used to put a headline on the map without AI.
// Matching is case-sensitive so "US" does not match the word "us".
const COUNTRIES: { code: string; name: string; terms: string[] }[] = [
  { code: "PAK", name: "Pakistan", terms: ["Pakistan", "Pakistani", "Islamabad", "Karachi", "Lahore", "Punjab", "Sindh", "Balochistan", "PSX"] },
  { code: "IND", name: "India", terms: ["India", "Indian", "New Delhi", "Mumbai", "Modi"] },
  { code: "SAU", name: "Saudi Arabia", terms: ["Saudi", "Saudis", "Riyadh", "Jeddah"] },
  { code: "PSE", name: "Palestine", terms: ["Palestine", "Palestinian", "Palestinians", "Gaza", "West Bank", "Hamas"] },
  { code: "ISR", name: "Israel", terms: ["Israel", "Israeli", "Netanyahu"] },
  { code: "IRN", name: "Iran", terms: ["Iran", "Iranian", "Tehran"] },
  { code: "UKR", name: "Ukraine", terms: ["Ukraine", "Ukrainian", "Kyiv", "Zelensky"] },
  { code: "RUS", name: "Russia", terms: ["Russia", "Russian", "Moscow", "Putin", "Kremlin"] },
  { code: "CHN", name: "China", terms: ["China", "Chinese", "Beijing"] },
  { code: "LBN", name: "Lebanon", terms: ["Lebanon", "Lebanese", "Beirut", "Hezbollah"] },
  { code: "SYR", name: "Syria", terms: ["Syria", "Syrian", "Damascus"] },
  { code: "YEM", name: "Yemen", terms: ["Yemen", "Yemeni", "Houthi", "Houthis"] },
  { code: "IRQ", name: "Iraq", terms: ["Iraq", "Iraqi", "Baghdad"] },
  { code: "AFG", name: "Afghanistan", terms: ["Afghanistan", "Afghan", "Kabul", "Taliban"] },
  { code: "ARE", name: "United Arab Emirates", terms: ["UAE", "Emirates", "Emirati", "Dubai", "Abu Dhabi"] },
  { code: "QAT", name: "Qatar", terms: ["Qatar", "Qatari", "Doha"] },
  { code: "EGY", name: "Egypt", terms: ["Egypt", "Egyptian", "Cairo"] },
  { code: "TUR", name: "Turkey", terms: ["Turkey", "Turkish", "Turkiye", "Türkiye", "Ankara", "Istanbul"] },
  { code: "SDN", name: "Sudan", terms: ["Sudan", "Sudanese", "Khartoum"] },
  { code: "BGD", name: "Bangladesh", terms: ["Bangladesh", "Bangladeshi", "Dhaka"] },
  { code: "LKA", name: "Sri Lanka", terms: ["Sri Lanka", "Sri Lankan"] },
  { code: "JPN", name: "Japan", terms: ["Japan", "Japanese", "Tokyo"] },
  { code: "KOR", name: "South Korea", terms: ["South Korea", "South Korean", "Seoul"] },
  { code: "PRK", name: "North Korea", terms: ["North Korea", "North Korean", "Pyongyang"] },
  { code: "AUS", name: "Australia", terms: ["Australia", "Australian", "Sydney", "Melbourne"] },
  { code: "FRA", name: "France", terms: ["France", "French", "Paris"] },
  { code: "DEU", name: "Germany", terms: ["Germany", "German", "Berlin"] },
  { code: "ITA", name: "Italy", terms: ["Italy", "Italian", "Rome"] },
  { code: "ESP", name: "Spain", terms: ["Spain", "Spanish", "Madrid"] },
  { code: "CAN", name: "Canada", terms: ["Canada", "Canadian"] },
  { code: "BRA", name: "Brazil", terms: ["Brazil", "Brazilian"] },
  { code: "MEX", name: "Mexico", terms: ["Mexico", "Mexican"] },
  { code: "VEN", name: "Venezuela", terms: ["Venezuela", "Venezuelan", "Maduro"] },
  { code: "NGA", name: "Nigeria", terms: ["Nigeria", "Nigerian"] },
  { code: "ZAF", name: "South Africa", terms: ["South Africa", "South African"] },
  { code: "GBR", name: "United Kingdom", terms: ["UK", "Britain", "British", "England", "Scotland", "Scottish", "Wales", "Welsh", "London", "Starmer"] },
  { code: "USA", name: "United States", terms: ["US", "USA", "United States", "America", "American", "Washington", "Trump", "White House"] },
];

// Same rule the AI prompt uses: with no country mentioned, use the source's home country.
const SOURCE_HOME: Record<string, string> = {
  "ARY News": "PAK",
  "Geo TV": "PAK",
  "Arab News": "SAU",
  "BBC News": "GBR",
};

const MATCHERS = COUNTRIES.map((c) => ({
  code: c.code,
  pattern: new RegExp(`\\b(?:${c.terms.join("|")})\\b`),
}));

/** Code of the country mentioned earliest in the text, if any. */
function firstCountryIn(text: string): string | null {
  let best: { code: string; index: number } | null = null;
  for (const { code, pattern } of MATCHERS) {
    const index = text.search(pattern);
    if (index !== -1 && (!best || index < best.index)) best = { code, index };
  }
  return best?.code ?? null;
}

/** Groups raw RSS headlines by country, for display while AI summaries are pending or unavailable. */
export function headlinesToNewsData(items: RawHeadline[]): NewsData {
  const byCode = new Map<string, Country>();

  for (const item of items) {
    if (!item.title) continue;
    const code = firstCountryIn(item.title) ?? firstCountryIn(item.description) ?? SOURCE_HOME[item.source];
    const info = COUNTRIES.find((c) => c.code === code);
    if (!info) continue;

    let country = byCode.get(info.code);
    if (!country) {
      country = { name: info.name, code: info.code, stories: [] };
      byCode.set(info.code, country);
    }
    country.stories.push({
      headline: item.title,
      summary: item.description,
      source: item.source,
      category: "other",
      link: item.link || undefined,
    });
  }

  return {
    countries: Array.from(byCode.values()),
    updated_at: new Date().toISOString(),
    unsummarized: true,
  };
}
