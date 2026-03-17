import api from './api';

export const likeApi = {
  /** Toggle like on an article */
  toggle: (articleId: string) =>
    api.post<{ success: boolean; data: { liked: boolean; likeCount: number } }>(
      `/likes/${articleId}`
    ),

  /** Check if article is liked */
  check: (articleId: string) =>
    api.get<{ success: boolean; data: { liked: boolean } }>(`/likes/${articleId}/check`),
};
