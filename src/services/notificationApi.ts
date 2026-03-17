import api from './api';
import { PaginationInfo } from './articleApi';

export interface Notification {
  id: string;
  recipient: string;
  type: 'like' | 'comment' | 'follow' | 'article_approved' | 'article_rejected' | 'new_article' | 'comment_reply' | 'author_approved' | 'author_rejected' | 'system';
  message: string;
  relatedArticle?: {
    id: string;
    title: string;
  };
  relatedUser?: {
    id: string;
    name: string;
  };
  isRead: boolean;
  createdAt: string;
}

export interface NotificationListResponse {
  notifications: Notification[];
  pagination: PaginationInfo;
  unreadCount: number;
}

export const notificationApi = {
  /** List notifications for the current user */
  list: (params?: { page?: number; limit?: number }) =>
    api.get<{ success: boolean; data: NotificationListResponse }>('/notifications', { params }),

  /** Mark a notification as read */
  markRead: (id: string) =>
    api.patch<{ success: boolean; data: Notification }>(`/notifications/${id}/read`),

  /** Mark all as read */
  markAllRead: () =>
    api.patch<{ success: boolean; data: { message: string } }>('/notifications/read-all'),

  /** Get unread count */
  unreadCount: () =>
    api.get<{ success: boolean; data: { count: number } }>('/notifications/unread-count'),
};
