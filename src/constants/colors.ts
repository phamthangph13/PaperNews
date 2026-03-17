// Premium editorial color palette
export interface ThemeColors {
    bg: string;
    surface: string;
    surfaceElevated: string;
    text: string;
    secondary: string;
    muted: string;
    accent: string;
    accentLight: string;
    border: string;
    borderLight: string;
    error: string;
    success: string;
    warning: string;
    card: string;
    overlay: string;
    glass: string;
    glassBorder: string;
    tabBar: string;
    tabBarBorder: string;
    gradientStart: string;
    gradientEnd: string;
    gradientCardStart: string;
    gradientCardEnd: string;
}

const light: ThemeColors = {
    bg: '#FAFBFE',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    text: '#0F172A',
    secondary: '#475569',
    muted: '#94A3B8',
    accent: '#2563EB',
    accentLight: '#EFF6FF',
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    error: '#EF4444',
    success: '#22C55E',
    warning: '#F59E0B',
    card: '#FFFFFF',
    overlay: 'rgba(15, 23, 42, 0.6)',
    glass: 'rgba(255, 255, 255, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.3)',
    tabBar: 'rgba(255, 255, 255, 0.92)',
    tabBarBorder: 'rgba(226, 232, 240, 0.8)',
    gradientStart: '#0F172A',
    gradientEnd: '#1E3A5F',
    gradientCardStart: 'rgba(15, 23, 42, 0)',
    gradientCardEnd: 'rgba(15, 23, 42, 0.85)',
};

const dark: ThemeColors = {
    bg: '#0B1120',
    surface: '#131C2E',
    surfaceElevated: '#1A2540',
    text: '#F1F5F9',
    secondary: '#94A3B8',
    muted: '#64748B',
    accent: '#60A5FA',
    accentLight: '#172554',
    border: '#1E293B',
    borderLight: '#1E293B',
    error: '#F87171',
    success: '#4ADE80',
    warning: '#FBBF24',
    card: '#131C2E',
    overlay: 'rgba(0, 0, 0, 0.7)',
    glass: 'rgba(19, 28, 46, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.08)',
    tabBar: 'rgba(11, 17, 32, 0.92)',
    tabBarBorder: 'rgba(30, 41, 59, 0.8)',
    gradientStart: '#0B1120',
    gradientEnd: '#172554',
    gradientCardStart: 'rgba(11, 17, 32, 0)',
    gradientCardEnd: 'rgba(11, 17, 32, 0.9)',
};

export const Colors = { light, dark };

// Static palette for direct use (non-themed)
export const Palette = {
    blue50: '#EFF6FF',
    blue100: '#DBEAFE',
    blue400: '#60A5FA',
    blue500: '#3B82F6',
    blue600: '#2563EB',
    blue700: '#1D4ED8',
    blue900: '#1E3A8A',
    navy: '#0F172A',
    navy800: '#1E293B',
    navy900: '#0B1120',
    white: '#FFFFFF',
    black: '#000000',
};
