import api from './api';
import { Category } from '../types/article';

export const categoryApi = {
  list: () => api.get<{ success: boolean; data: Category[] }>('/categories'),

  create: (name: string) =>
    api.post<{ success: boolean; data: Category }>('/categories', { name }),

  update: (id: string, data: Partial<Category>) =>
    api.put<{ success: boolean; data: Category }>(`/categories/${id}`, data),

  delete: (id: string) =>
    api.delete<{ success: boolean; data: { message: string } }>(`/categories/${id}`),
};
