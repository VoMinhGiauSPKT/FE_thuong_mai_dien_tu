export const SEO_DEFAULTS = {
  siteName: 'DGT Events',
  imageUrl: '/anh-seo.jpg',
  imageWidth: 1200,
  imageHeight: 630,
  imageType: 'image/jpeg',
  locale: 'vi_VN',
  phoneNumbers: '0932865702',
  emails: 'minhgiauvo13@gmail.com',
  countryName: 'Việt Nam',
} as const;

export function getSiteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(
    /\/+$/,
    '',
  );
}

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000').replace(
    /\/+$/,
    '',
  );
}

export function formatVietnameseDate(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export async function serverFetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${getApiBaseUrl()}${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
