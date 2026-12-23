import {
  ALLOWED_UPLOAD_IMAGE_TYPES,
  MAX_UPLOAD_IMAGE_BYTES,
} from '@/lib/constants';

export function validateUploadImageFile(file: File): string | null {
  if (!ALLOWED_UPLOAD_IMAGE_TYPES.has(file.type)) {
    return 'Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF';
  }

  if (file.size === 0) {
    return 'Tệp ảnh không hợp lệ';
  }

  if (file.size > MAX_UPLOAD_IMAGE_BYTES) {
    const maxMb = Math.round(MAX_UPLOAD_IMAGE_BYTES / (1024 * 1024));
    return `Dung lượng ảnh tối đa là ${maxMb}MB`;
  }

  return null;
}

export function preloadImageThenClear(
  url: string | null | undefined,
  onDone: () => void,
): void {
  if (!url || typeof window === 'undefined') {
    onDone();
    return;
  }

  const img = new window.Image();
  img.onload = onDone;
  img.onerror = onDone;
  img.src = url;
}
