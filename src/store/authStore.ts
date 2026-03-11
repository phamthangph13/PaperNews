import { create } from 'zustand';
import { User } from '../types/user';
import { mockUsers } from '../data/users';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => boolean;
    logout: () => void;
    updateProfile: (updates: Partial<User>) => void;
    switchRole: (role: User['role']) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: mockUsers[0], // Default logged in as author for demo
    isAuthenticated: true,

    login: (email: string, _password: string) => {
        const found = mockUsers.find((u) => u.email === email);
        if (found) {
            set({ user: found, isAuthenticated: true });
            return true;
        }
        return false;
    },

    logout: () => {
        set({ user: null, isAuthenticated: false });
    },

    updateProfile: (updates) => {
        set((state) => ({
            user: state.user ? { ...state.user, ...updates } : null,
        }));
    },

    switchRole: (role) => {
        const target = mockUsers.find((u) => u.role === role);
        if (target) {
            set({ user: target, isAuthenticated: true });
        }
    },
}));
