import { create } from 'zustand';

interface SettingsState {
    isDarkMode: boolean;
    fontSize: 'small' | 'medium' | 'large';
    toggleDarkMode: () => void;
    setFontSize: (size: 'small' | 'medium' | 'large') => void;
    getFontScale: () => number;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
    isDarkMode: false,
    fontSize: 'medium',

    toggleDarkMode: () => {
        set((state) => ({ isDarkMode: !state.isDarkMode }));
    },

    setFontSize: (size) => {
        set({ fontSize: size });
    },

    getFontScale: () => {
        const { fontSize } = get();
        switch (fontSize) {
            case 'small': return 0.85;
            case 'large': return 1.15;
            default: return 1;
        }
    },
}));
