export const Colors = {
  light: {
    bg: '#FAFAF8',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    secondary: '#6B6B6B',
    muted: '#9B9B9B',
    border: '#E8E8E6',
    accent: '#D4A574',
    danger: '#C44536',
    success: '#4A7C59',
  },
  dark: {
    bg: '#121212',
    surface: '#1E1E1E',
    text: '#F0F0EE',
    secondary: '#A0A0A0',
    muted: '#6B6B6B',
    border: '#2E2E2E',
    accent: '#D4A574',
    danger: '#E05545',
    success: '#5A9C69',
  },
};

export type ThemeColors = typeof Colors.light;
