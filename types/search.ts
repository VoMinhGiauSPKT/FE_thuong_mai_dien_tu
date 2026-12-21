export interface SearchSuggestionCategory {
  id: number;
  name: string;
  slug: string;
}

export interface SearchSuggestionEvent {
  id: number;
  title: string;
  slug: string;
  bannerUrl: string | null;
  city: string;
  startTime: string;
}

export interface SearchSuggestionsResponse {
  categories: SearchSuggestionCategory[];
  events: SearchSuggestionEvent[];
}

