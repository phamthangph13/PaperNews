import { Colors, ThemeColors } from '../constants/colors';
import { useSettingsStore } from '../store/settingsStore';

export function useTheme(): ThemeColors {
    const isDarkMode = useSettingsStore((s) => s.isDarkMode);
    return isDarkMode ? Colors.dark : Colors.light;
}
