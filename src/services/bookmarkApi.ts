import api from './api';
import { Article } from '../types/article';
import { PaginationInfo } from './articleApi';

export interface BookmarkListResponse {
  articles: Article[];
  pagination: PaginationInfo;
}

export const bookmarkApi = {
  /** Get current user's bookmarks */
  list: (params?: { page?: number; limit?: number }) =>
    api.get<{ success: boolean; data: BookmarkListResponse }>('/bookmarks', { params }),

  /** Toggle bookmark on an article */
  toggle: (articleId: string) =>
    api.post<{ success: boolean; data: { bookmarked: boolean; bookmarkCount: number } }>(
      `/bookmarks/${articleId}`
    ),

  /** Check if article is bookmarked */
  check: (articleId: string) =>
    api.get<{ success: boolean; data: { bookmarked: boolean } }>(`/bookmarks/${articleId}/check`),
};
