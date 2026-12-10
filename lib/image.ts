export const DEFAULT_PLACEHOLDER_IMAGE = '/placeholder.png';

export function getImageUrl(url?: string | null): string {
  const trimmed = url?.trim();
  return trimmed ? trimmed : DEFAULT_PLACEHOLDER_IMAGE;
}
