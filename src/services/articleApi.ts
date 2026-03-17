import api from './api';
import { Article, ArticleStatus } from '../types/article';

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ArticleListResponse {
  articles: Article[];
  pagination: PaginationInfo;
}

export interface ArticleListParams {
  page?: number;
  limit?: number;
  status?: ArticleStatus | string;
  category?: string;
  author?: string;
  search?: string;
  featured?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const articleApi = {
  list: (params?: ArticleListParams) =>
    api.get<{ success: boolean; data: ArticleListResponse }>('/articles', { params }),

  getById: (id: string) =>
    api.get<{ success: boolean; data: Article }>(`/articles/${id}`),

  create: (formData: FormData) =>
    api.post<{ success: boolean; data: Article }>('/articles', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  update: (id: string, formData: FormData) =>
    api.put<{ success: boolean; data: Article }>(`/articles/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  delete: (id: string) =>
    api.delete<{ success: boolean; data: { message: string } }>(`/articles/${id}`),

  updateStatus: (id: string, status: ArticleStatus, rejectReason?: string) =>
    api.patch<{ success: boolean; data: Article }>(`/articles/${id}/status`, {
      status,
      rejectReason,
    }),

  toggleFeatured: (id: string) =>
    api.patch<{ success: boolean; data: Article }>(`/articles/${id}/featured`),
};
