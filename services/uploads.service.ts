import { apiFetch } from '@/lib/api';
import type { UploadImageResponse } from '@/types/upload';

export const uploadsService = {
  uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch<UploadImageResponse>('/uploads/image', {
      method: 'POST',
      body: formData,
    });
  },
};
