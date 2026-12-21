import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { SearchSuggestionsResponse } from '@/types/search';

export const searchService = {
  getSuggestions(q: string, signal?: AbortSignal) {
    const qs = buildQueryString({ q: q.trim() });
    return apiFetch<SearchSuggestionsResponse>(`/search/suggestions${qs}`, {
      signal,
    });
  },
};

