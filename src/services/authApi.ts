import api from './api';
import { User } from '../types/user';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RegisterResponse {
  userId: string;
  message: string;
}

export interface VerifyOtpResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface VerifyResetOtpResponse {
  resetToken: string;
}

export interface MessageResponse {
  message: string;
}

export const authApi = {
  register: (name: string, email: string, password: string) =>
    api.post<{ success: boolean; data: RegisterResponse }>('/auth/register', {
      name,
      email,
      password,
    }),

  verifyOtp: (email: string, otp: string) =>
    api.post<{ success: boolean; data: VerifyOtpResponse }>('/auth/verify-otp', {
      email,
      otp,
    }),

  resendOtp: (email: string) =>
    api.post<{ success: boolean; data: MessageResponse }>('/auth/resend-otp', {
      email,
    }),

  login: (email: string, password: string) =>
    api.post<{ success: boolean; data: LoginResponse }>('/auth/login', {
      email,
      password,
    }),

  forgotPassword: (email: string) =>
    api.post<{ success: boolean; data: MessageResponse }>('/auth/forgot-password', {
      email,
    }),

  verifyResetOtp: (email: string, otp: string) =>
    api.post<{ success: boolean; data: VerifyResetOtpResponse }>('/auth/verify-reset-otp', {
      email,
      otp,
    }),

  resetPassword: (resetToken: string, newPassword: string) =>
    api.post<{ success: boolean; data: MessageResponse }>('/auth/reset-password', {
      resetToken,
      newPassword,
    }),
};
