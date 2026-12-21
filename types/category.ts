import type { PaginationParams } from '@/types/api';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetAdminCategoriesParams extends PaginationParams {
  search?: string;
  name?: string;
  slug?: string;
  isActive?: boolean;
}

export interface CreateCategoryPayload {
  name: string;
  slug?: string;
  description?: string | null;
  isActive?: boolean;
}

export interface UpdateCategoryPayload {
  name?: string;
  slug?: string;
  description?: string | null;
  isActive?: boolean;
}

