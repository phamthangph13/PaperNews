export type UserRole = 'user' | 'author' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  bio: string;
  role: UserRole;
  avatarUrl?: string;
  avatarInitial: string;
  isVerified?: boolean;
  isBanned?: boolean;
  createdAt: string;
  updatedAt?: string;
  articleCount?: number;
  website?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  followersCount?: number;
  followingCount?: number;
}

export interface AuthorRequest {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}
