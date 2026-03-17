import api from './api';

export const followApi = {
  /** Toggle follow a user */
  toggle: (userId: string) =>
    api.post<{ success: boolean; data: { following: boolean; followerCount: number } }>(
      `/follows/${userId}`
    ),

  /** Check if following a user */
  check: (userId: string) =>
    api.get<{ success: boolean; data: { following: boolean } }>(`/follows/${userId}/check`),

  /** Get followers of a user */
  followers: (userId: string, params?: { page?: number; limit?: number }) =>
    api.get<{ success: boolean; data: any }>(`/follows/${userId}/followers`, { params }),

  /** Get users that a user follows */
  following: (userId: string, params?: { page?: number; limit?: number }) =>
    api.get<{ success: boolean; data: any }>(`/follows/${userId}/following`, { params }),
};
