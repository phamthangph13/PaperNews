import { create } from 'zustand';
import { User } from '../types/user';
import { authApi } from '../services/authApi';
import { userApi } from '../services/userApi';
import { saveTokens, clearTokens, getAccessToken } from '../services/tokenStorage';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  /** Login with email + password → returns tokens and user */
  login: (email: string, password: string) => Promise<boolean>;
  /** Register → sends OTP email (user is not yet authenticated) */
  register: (name: string, email: string, password: string) => Promise<boolean>;
  /** Verify registration OTP → authenticates user */
  verifyOtp: (email: string, otp: string) => Promise<boolean>;
  /** Resend registration OTP */
  resendOtp: (email: string) => Promise<boolean>;
  /** Forgot password → sends reset OTP */
  forgotPassword: (email: string) => Promise<boolean>;
  /** Verify reset OTP → returns resetToken */
  verifyResetOtp: (email: string, otp: string) => Promise<string | null>;
  /** Reset password using resetToken */
  resetPassword: (resetToken: string, newPassword: string) => Promise<boolean>;
  /** Fetch current user profile (e.g., on app start) */
  fetchProfile: () => Promise<void>;
  /** Update current user profile */
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
  /** Logout and clear tokens */
  logout: () => Promise<void>;
  /** Restore session from stored token on app launch */
  restoreSession: () => Promise<void>;
  /** Clear any error */
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await authApi.login(email, password);
      const { accessToken, refreshToken, user } = data.data;
      await saveTokens(accessToken, refreshToken);
      set({ user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Đăng nhập thất bại';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      await authApi.register(name, email, password);
      set({ isLoading: false });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Đăng ký thất bại';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  verifyOtp: async (email, otp) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await authApi.verifyOtp(email, otp);
      const { accessToken, refreshToken, user } = data.data;
      await saveTokens(accessToken, refreshToken);
      set({ user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Xác thực OTP thất bại';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  resendOtp: async (email) => {
    set({ isLoading: true, error: null });
    try {
      await authApi.resendOtp(email);
      set({ isLoading: false });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Gửi lại OTP thất bại';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  forgotPassword: async (email) => {
    set({ isLoading: true, error: null });
    try {
      await authApi.forgotPassword(email);
      set({ isLoading: false });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Yêu cầu thất bại';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  verifyResetOtp: async (email, otp) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await authApi.verifyResetOtp(email, otp);
      set({ isLoading: false });
      return data.data.resetToken;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Xác thực OTP thất bại';
      set({ error: msg, isLoading: false });
      return null;
    }
  },

  resetPassword: async (resetToken, newPassword) => {
    set({ isLoading: true, error: null });
    try {
      await authApi.resetPassword(resetToken, newPassword);
      set({ isLoading: false });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Đặt lại mật khẩu thất bại';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  fetchProfile: async () => {
    try {
      const { data } = await userApi.getProfile();
      set({ user: data.data, isAuthenticated: true });
    } catch {
      set({ user: null, isAuthenticated: false });
    }
  },

  updateProfile: async (updates) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await userApi.updateProfile(updates);
      set({ user: data.data, isLoading: false });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Cập nhật thất bại';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    await clearTokens();
    set({ user: null, isAuthenticated: false, error: null });
  },

  restoreSession: async () => {
    const token = await getAccessToken();
    if (!token) return;

    try {
      const { data } = await userApi.getProfile();
      set({ user: data.data, isAuthenticated: true });
    } catch {
      await clearTokens();
      set({ user: null, isAuthenticated: false });
    }
  },

  clearError: () => set({ error: null }),
}));
