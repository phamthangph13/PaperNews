import api from './api';
import { User } from '../types/user';
import { PaginationInfo } from './articleApi';

export interface UserListResponse {
  users: User[];
  pagination: PaginationInfo;
}

export interface PublicProfile extends Pick<User, 'id' | 'name' | 'bio' | 'avatarUrl' | 'role' | 'createdAt'> {
  articleCount: number;
  followersCount: number;
  followingCount: number;
  recentArticles: any[];
}

export const userApi = {
  getProfile: () => api.get<{ success: boolean; data: User }>('/users/me'),

  updateProfile: (data: Partial<User>) =>
    api.put<{ success: boolean; data: User }>('/users/me', data),

  getPublicProfile: (id: string) =>
    api.get<{ success: boolean; data: PublicProfile }>(`/users/${id}/profile`),

  listUsers: (params?: { page?: number; limit?: number; search?: string; role?: string }) =>
    api.get<{ success: boolean; data: UserListResponse }>('/users', { params }),

  toggleBan: (id: string) =>
    api.patch<{ success: boolean; data: User }>(`/users/${id}/ban`),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.patch<{ success: boolean }>('/users/me/password', data),

  requestAuthor: (reason: string) =>
    api.post<{ success: boolean }>('/users/me/request-author', { reason }),
};
