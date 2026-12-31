'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { getErrorMessage, SessionExpiredError } from '@/lib/api';
import {
  type CropAreaPixels,
  cropImageToFile,
  isAspectRatioMatched,
  readImageDimensions,
} from '@/lib/image-crop';
import { preloadImageThenClear, validateUploadImageFile } from '@/lib/upload';
import { uploadsService } from '@/services/uploads.service';

interface UseImageUploadOptions {
  fallbackErrorMessage?: string;
  uploader?: (file: File) => Promise<{ url: string }>;
  cropAspect?: number;
  cropTolerance?: number;
  maxCropWidth?: number;
}

export interface UploadImageParams {
  onUploaded: (url: string) => Promise<void> | void;
  successMessage?: string;
  errorMessage?: string;
}

interface PendingCropTask {
  src: string;
  isObjectUrl: boolean;
  originalFileName?: string;
  originalMimeType?: string;
  params: UploadImageParams;
}

export function useImageUpload(options: UseImageUploadOptions = {}) {
  const {
    fallbackErrorMessage = 'Không thể tải ảnh lên',
    uploader = uploadsService.uploadImage,
    cropAspect,
    cropTolerance = 0.02,
    maxCropWidth = 1600,
  } = options;
  const [localPreview, setLocalPreview] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [cropping, setCropping] = React.useState(false);
  const [pendingCrop, setPendingCrop] = React.useState<PendingCropTask | null>(
    null,
  );

  React.useEffect(() => {
    if (!localPreview) return;
    return () => {
      URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  React.useEffect(() => {
    if (!pendingCrop?.isObjectUrl) return;
    const objectUrl = pendingCrop.src;
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [pendingCrop]);

  async function performUpload(
    file: File,
    params: UploadImageParams,
  ): Promise<boolean> {
    const validationError = validateUploadImageFile(file);
    if (validationError) {
      toast.error(validationError);
      return false;
    }

    const preview = URL.createObjectURL(file);
    setLocalPreview(preview);
    setUploading(true);

    try {
      const uploaded = await uploader(file);
      await params.onUploaded(uploaded.url);
      preloadImageThenClear(uploaded.url, () => {
        setLocalPreview(null);
      });
      if (params.successMessage) {
        toast.success(params.successMessage);
      }
      return true;
    } catch (err) {
      setLocalPreview(null);
      if (err instanceof SessionExpiredError) return false;
      toast.error(
        getErrorMessage(err, params.errorMessage ?? fallbackErrorMessage),
      );
      return false;
    } finally {
      setUploading(false);
    }
  }

  async function uploadFile(
    file: File | undefined,
    params: UploadImageParams,
  ): Promise<boolean> {
    if (!file) return false;

    const validationError = validateUploadImageFile(file);
    if (validationError) {
      toast.error(validationError);
      return false;
    }

    if (cropAspect && cropAspect > 0) {
      try {
        const { width, height } = await readImageDimensions(file);
        if (!isAspectRatioMatched(width, height, cropAspect, cropTolerance)) {
          setPendingCrop({
            src: URL.createObjectURL(file),
            isObjectUrl: true,
            originalFileName: file.name,
            originalMimeType: file.type,
            params,
          });
          return false;
        }
      } catch {
        toast.error('Không thể đọc kích thước tệp ảnh này');
        return false;
      }
    }

    return performUpload(file, params);
  }

  function openCropForUrl(
    imageUrl: string,
    params: UploadImageParams,
    fileName = 'cropped-image',
  ) {
    if (!imageUrl) return;
    setPendingCrop({
      src: imageUrl,
      isObjectUrl: false,
      originalFileName: fileName,
      params,
    });
  }

  function cancelCrop() {
    if (cropping) return;
    setPendingCrop(null);
  }

  async function confirmCrop(cropArea: CropAreaPixels): Promise<boolean> {
    if (!pendingCrop) return false;
    setCropping(true);
    try {
      const croppedFile = await cropImageToFile(pendingCrop.src, cropArea, {
        originalFileName: pendingCrop.originalFileName,
        originalMimeType: pendingCrop.originalMimeType,
        maxWidth: maxCropWidth,
      });
      const targetParams = pendingCrop.params;
      setPendingCrop(null);
      return await performUpload(croppedFile, targetParams);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Không thể cắt ảnh, vui lòng thử lại'));
      return false;
    } finally {
      setCropping(false);
    }
  }

  return {
    localPreview,
    setLocalPreview,
    uploading,
    cropping,
    cropOpen: Boolean(pendingCrop),
    cropSrc: pendingCrop?.src ?? null,
    uploadFile,
    openCropForUrl,
    confirmCrop,
    cancelCrop,
  };
}
