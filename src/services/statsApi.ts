import api from './api';

export interface AuthorStats {
  totalArticles: number;
  publishedArticles: number;
  pendingArticles: number;
  draftArticles: number;
  rejectedArticles: number;
  totalViews: number;
  totalBookmarks: number;
  followerCount: number;
  totalComments: number;
}

export interface TopCategory {
  _id: string;
  name: string;
  articleCount: number;
}

export interface UsersByRole {
  _id: string;
  count: number;
}

export interface AdminStats {
  totalUsers: number;
  totalArticles: number;
  totalCategories: number;
  pendingArticles: number;
  pendingRequests: number;
  recentArticles: number;
  topCategories: TopCategory[];
  usersByRole: UsersByRole[];
}

export const statsApi = {
  getAuthorStats: () =>
    api.get<{ success: boolean; data: AuthorStats }>('/stats/author'),

  getAdminStats: () =>
    api.get<{ success: boolean; data: AdminStats }>('/stats/admin'),
};
