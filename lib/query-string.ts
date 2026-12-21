export type QueryParamValue =
  | string
  | number
  | boolean
  | readonly (string | number)[]
  | null
  | undefined;

export function buildQueryString(params: object): string {
  const searchParams = new URLSearchParams();

  for (const [key, rawValue] of Object.entries(params)) {
    const value = rawValue as QueryParamValue;
    if (value === undefined || value === null || value === '') continue;

    if (Array.isArray(value)) {
      const joined = value
        .map((item) => String(item).trim())
        .filter(Boolean)
        .join(',');
      if (joined) searchParams.set(key, joined);
      continue;
    }

    searchParams.set(key, String(value));
  }

  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

