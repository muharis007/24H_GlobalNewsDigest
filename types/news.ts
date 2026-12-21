export type Category = "politics" | "conflict" | "economy" | "sports" | "tech" | "health" | "other";
export type Sentiment = "positive" | "negative" | "neutral";

export interface StoryLink {
  source: string;
  url: string;
}

export interface Story {
  headline: string;
  summary: string;
  source: string;
  category: Category;
  link?: string;
  links?: StoryLink[];
  breaking?: boolean;
  sentiment?: Sentiment;
}

export interface Country {
  name: string;
  code: string;
  stories: Story[];
  overall_sentiment?: Sentiment;
  sentiment_score?: number;
}

export interface NewsData {
  countries: Country[];
  updated_at: string;
  /** True when stories are raw RSS headlines rather than AI summaries. */
  unsummarized?: boolean;
}

export interface CountryCoord {
  lat: number;
  lng: number;
}
