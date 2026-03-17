import { useSettingsStore } from '../store/settingsStore';

/**
 * Returns a function that multiplies a base font size by the user's preferred scale.
 * Usage:  const sf = useScaledFont();  fontSize: sf(16)
 */
export function useScaledFont() {
    const getFontScale = useSettingsStore((s) => s.getFontScale);
    return (size: number) => Math.round(size * getFontScale());
}
