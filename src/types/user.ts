export type UserRole = 'user' | 'author' | 'admin';

export interface User {
    id: string;
    name: string;
    email: string;
    bio: string;
    role: UserRole;
    avatarInitial: string;
    createdAt: string;
    articleCount?: number;
    isBanned?: boolean;
}

export interface AuthorRequest {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: string;
}
