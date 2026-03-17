import api from './api';
import { AuthorRequest } from '../types/user';
import { PaginationInfo } from './articleApi';

export interface AuthorRequestListResponse {
  requests: AuthorRequest[];
  pagination: PaginationInfo;
}

export const authorRequestApi = {
  create: (reason: string) =>
    api.post<{ success: boolean; data: AuthorRequest }>('/author-requests', { reason }),

  list: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get<{ success: boolean; data: AuthorRequestListResponse }>('/author-requests', {
      params,
    }),

  handle: (id: string, action: 'approved' | 'rejected') =>
    api.patch<{ success: boolean; data: AuthorRequest }>(`/author-requests/${id}`, {
      action,
    }),
};
