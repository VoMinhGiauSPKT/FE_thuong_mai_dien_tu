'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { getErrorMessage, SessionExpiredError } from '@/lib/api';
import { preloadImageThenClear, validateUploadImageFile } from '@/lib/upload';
import { uploadsService } from '@/services/uploads.service';

interface UseImageUploadOptions {
  fallbackErrorMessage?: string;
  uploader?: (file: File) => Promise<{ url: string }>;
}

export function useImageUpload(options: UseImageUploadOptions = {}) {
  const {
    fallbackErrorMessage = 'Không thể tải ảnh lên',
    uploader = uploadsService.uploadImage,
  } = options;
  const [localPreview, setLocalPreview] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);

  React.useEffect(() => {
    if (!localPreview) return;
    return () => {
      URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  async function uploadFile(
    file: File | undefined,
    params: {
      onUploaded: (url: string) => Promise<void> | void;
      successMessage?: string;
      errorMessage?: string;
    },
  ): Promise<boolean> {
    if (!file) return false;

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

  return {
    localPreview,
    setLocalPreview,
    uploading,
    uploadFile,
  };
}
