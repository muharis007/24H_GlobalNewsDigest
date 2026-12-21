export interface NewsSource {
  name: string;
  url: string;
  /** For national outlets: the country a story is about when it names none. */
  home?: string;
}

export const RSS_SOURCES: NewsSource[] = [
  // Worldwide
  { name: "BBC News", url: "https://feeds.bbci.co.uk/news/rss.xml", home: "GBR" },
  { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  { name: "UN News", url: "https://news.un.org/feed/subscribe/en/news/all/rss.xml" },
  // Europe
  { name: "DW", url: "https://rss.dw.com/rdf/rss-en-world" },
  { name: "Euronews", url: "https://www.euronews.com/rss?level=theme&name=news" },
  { name: "France 24", url: "https://www.france24.com/en/rss" },
  // Africa
  { name: "Africanews", url: "https://www.africanews.com/feed/rss" },
  // Middle East
  { name: "Arab News", url: "https://www.arabnews.com/rss.xml", home: "SAU" },
  // Asia
  { name: "ARY News", url: "https://arynews.tv/feed/", home: "PAK" },
  { name: "The Hindu", url: "https://www.thehindu.com/news/international/feeder/default.rss" },
  { name: "CNA", url: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6511" },
  // Americas
  { name: "NPR", url: "https://feeds.npr.org/1004/rss.xml" },
  { name: "MercoPress", url: "https://en.mercopress.com/rss/" },
  { name: "Buenos Aires Times", url: "https://www.batimes.com.ar/feed", home: "ARG" },
  // Oceania
  { name: "ABC Australia", url: "https://www.abc.net.au/news/feed/51120/rss.xml", home: "AUS" },
];

export const SOURCE_HOME: Record<string, string | undefined> = Object.fromEntries(
  RSS_SOURCES.map((s) => [s.name, s.home])
);
