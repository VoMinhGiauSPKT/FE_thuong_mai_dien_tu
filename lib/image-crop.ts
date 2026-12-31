export interface CropAreaPixels {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const EVENT_MEDIA_ASPECT_RATIO = 16 / 9;

export function isAspectRatioMatched(
  width: number,
  height: number,
  targetAspect: number,
  tolerance = 0.02,
): boolean {
  if (width <= 0 || height <= 0 || targetAspect <= 0) return false;
  const actualAspect = width / height;
  return Math.abs(actualAspect - targetAspect) / targetAspect <= tolerance;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    if (!src.startsWith('blob:') && !src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể đọc dữ liệu ảnh'));
    img.src = src;
  });
}

export async function readImageDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function resolveOutputMimeType(originalType?: string): {
  mimeType: string;
  extension: string;
} {
  if (originalType === 'image/png') {
    return { mimeType: 'image/png', extension: 'png' };
  }
  if (originalType === 'image/webp') {
    return { mimeType: 'image/webp', extension: 'webp' };
  }
  return { mimeType: 'image/jpeg', extension: 'jpg' };
}

function buildCroppedFileName(
  originalName: string | undefined,
  extension: string,
): string {
  const baseName = (originalName ?? 'cropped-image')
    .replace(/\.[^/.]+$/, '')
    .trim();
  const safeBase = baseName || 'cropped-image';
  return `${safeBase}.${extension}`;
}

export async function cropImageToFile(
  imageSrc: string,
  cropArea: CropAreaPixels,
  options?: {
    originalFileName?: string;
    originalMimeType?: string;
    maxWidth?: number;
    quality?: number;
  },
): Promise<File> {
  const img = await loadImageElement(imageSrc);

  const sourceWidth = Math.max(1, Math.round(cropArea.width));
  const sourceHeight = Math.max(1, Math.round(cropArea.height));
  const maxWidth = options?.maxWidth ?? 1600;
  const scale = sourceWidth > maxWidth ? maxWidth / sourceWidth : 1;

  const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
  const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ xử lý cắt ảnh');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    Math.round(cropArea.x),
    Math.round(cropArea.y),
    sourceWidth,
    sourceHeight,
    0,
    0,
    targetWidth,
    targetHeight,
  );

  const { mimeType, extension } = resolveOutputMimeType(
    options?.originalMimeType,
  );
  const quality = options?.quality ?? 0.92;

  const blob = await new Promise<Blob>((resolve, reject) => {
    try {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error('Không thể xuất ảnh sau khi cắt'));
          }
        },
        mimeType,
        quality,
      );
    } catch {
      reject(
        new Error(
          'Không thể cắt lại ảnh từ nguồn hiện tại. Vui lòng chọn ảnh từ thiết bị.',
        ),
      );
    }
  });

  return new File(
    [blob],
    buildCroppedFileName(options?.originalFileName, extension),
    { type: mimeType },
  );
}
