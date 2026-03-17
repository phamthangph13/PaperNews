export const Gradients = {
    // Main brand header gradient (navy → blue)
    header: ['#0F172A', '#172554', '#1E3A8A'] as const,

    // Button / accent gradient
    accent: ['#3B82F6', '#2563EB'] as const,
    accentVibrant: ['#60A5FA', '#3B82F6', '#2563EB'] as const,

    // Card image overlay (transparent → dark)
    cardOverlay: ['rgba(15, 23, 42, 0)', 'rgba(15, 23, 42, 0.4)', 'rgba(15, 23, 42, 0.88)'] as const,

    // Dark overlay for modals/overlays
    dark: ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.7)'] as const,

    // Subtle surface gradient (for search cards, category items)
    surfaceLight: ['#EFF6FF', '#DBEAFE'] as const,
    surfaceDark: ['#172554', '#131C2E'] as const,

    // Auth screen background
    auth: ['#0F172A', '#172554', '#1E3A8A', '#1D4ED8'] as const,
};
