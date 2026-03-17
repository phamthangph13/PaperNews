import api from './api';
import { PaginationInfo } from './articleApi';

export interface Comment {
  id: string;
  article: string;
  user: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommentListResponse {
  comments: Comment[];
  pagination: PaginationInfo;
}

export const commentApi = {
  /** List comments for an article */
  list: (articleId: string, params?: { page?: number; limit?: number }) =>
    api.get<{ success: boolean; data: CommentListResponse }>(
      `/comments/${articleId}`,
      { params }
    ),

  /** Create a comment */
  create: (articleId: string, content: string) =>
    api.post<{ success: boolean; data: Comment }>(`/comments/${articleId}`, { content }),

  /** Delete a comment */
  delete: (commentId: string) =>
    api.delete<{ success: boolean; data: { message: string } }>(`/comments/${commentId}`),
};
