import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  Category,
  CreateCategoryPayload,
  GetAdminCategoriesParams,
  UpdateCategoryPayload,
} from '@/types/category';

export const categoriesService = {
  getPublicCategories() {
    return apiFetch<Category[]>('/categories');
  },

  getPublicCategoryBySlug(slug: string) {
    return apiFetch<Category>(`/categories/${encodeURIComponent(slug)}`);
  },

  getAdminCategories(params: GetAdminCategoriesParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<Category>>(`/admin/categories${qs}`);
  },

  getAdminCategoryById(id: number) {
    return apiFetch<Category>(`/admin/categories/${id}`);
  },

  createCategory(payload: CreateCategoryPayload) {
    return apiFetch<{ message: string; category: Category }>(
      '/admin/categories',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  updateCategory(id: number, payload: UpdateCategoryPayload) {
    return apiFetch<{ message: string; category: Category }>(
      `/admin/categories/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },
};

