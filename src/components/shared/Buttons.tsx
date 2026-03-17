import React from 'react';
import { Text, StyleSheet, TouchableOpacity, Animated, ActivityIndicator, ViewStyle, ColorValue } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../hooks/useTheme';
import { Icon, IconName } from './Icon';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';
import { Shadows } from '../../constants/shadows';
import { Gradients } from '../../constants/gradients';
import { Anim } from '../../constants/animations';

// === Gradient Button (Primary CTA) ===
interface GradientButtonProps {
    title: string;
    onPress: () => void;
    icon?: IconName;
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
}

export function GradientButton({ title, onPress, icon, loading, disabled, style }: GradientButtonProps) {
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    const pressIn = () => {
        Animated.spring(scaleAnim, { toValue: Anim.pressScale, useNativeDriver: true, ...Anim.spring }).start();
    };
    const pressOut = () => {
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, ...Anim.spring }).start();
    };

    return (
        <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={onPress}
                onPressIn={pressIn}
                onPressOut={pressOut}
                disabled={disabled || loading}
            >
                <LinearGradient
                    colors={(disabled ? ['#9CA3AF', '#6B7280'] : [...Gradients.accent]) as [ColorValue, ColorValue, ...ColorValue[]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.gradientBtn, disabled && { opacity: 0.7 }]}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" size="small" />
                    ) : (
                        <>
                            {icon && <Icon name={icon} size={18} color="#FFF" style={{ marginRight: 6 }} />}
                            <Text style={styles.gradientBtnText}>{title}</Text>
                        </>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        </Animated.View>
    );
}

// === Solid Button ===
interface SolidButtonProps {
    title: string;
    onPress: () => void;
    icon?: IconName;
    variant?: 'accent' | 'error' | 'muted';
    size?: 'default' | 'small';
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
}

export function SolidButton({ title, onPress, icon, variant = 'accent', size = 'default', disabled, loading, style }: SolidButtonProps) {
    const theme = useTheme();
    const bgMap = { accent: theme.accent, error: theme.error, muted: theme.muted };
    const bg = bgMap[variant];

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            disabled={disabled || loading}
            style={[
                styles.solidBtn,
                size === 'small' && styles.solidBtnSmall,
                { backgroundColor: bg, opacity: disabled ? 0.5 : 1 },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color="#FFF" size="small" />
            ) : (
                <>
                    {icon && <Icon name={icon} size={size === 'small' ? 14 : 16} color="#FFF" style={{ marginRight: 4 }} />}
                    <Text style={[styles.solidBtnText, size === 'small' && styles.solidBtnTextSmall]}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}

// === Outline Button ===
interface OutlineButtonProps {
    title: string;
    onPress: () => void;
    icon?: IconName;
    size?: 'default' | 'small';
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
}

export function OutlineButton({ title, onPress, icon, size = 'default', disabled, loading, style }: OutlineButtonProps) {
    const theme = useTheme();
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            disabled={disabled || loading}
            style={[
                styles.outlineBtn,
                size === 'small' && styles.outlineBtnSmall,
                { borderColor: theme.accent, opacity: disabled ? 0.5 : 1 },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={theme.accent} size="small" />
            ) : (
                <>
                    {icon && <Icon name={icon} size={size === 'small' ? 14 : 16} color={theme.accent} style={{ marginRight: 4 }} />}
                    <Text style={[styles.outlineBtnText, size === 'small' && styles.outlineBtnTextSmall, { color: theme.accent }]}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}

// === Text Button ===
export interface TextButtonProps {
    title: string;
    onPress: () => void;
    icon?: IconName;
    color?: string;
    style?: ViewStyle;
}

export function TextButton({ title, onPress, icon, color, style }: TextButtonProps) {
    const theme = useTheme();
    const c = color || theme.accent;
    return (
        <TouchableOpacity activeOpacity={0.6} onPress={onPress} style={[styles.textBtn, style]}>
            {icon && <Icon name={icon} size={16} color={c} style={{ marginRight: 4 }} />}
            <Text style={[styles.textBtnText, { color: c }]}>{title}</Text>
        </TouchableOpacity>
    );
}

// === IconButton ===
interface IconButtonProps {
    name: IconName;
    onPress: () => void;
    size?: number;
    color?: string;
    style?: ViewStyle;
}

export function IconButton({ name, onPress, size = 22, color, style }: IconButtonProps) {
    const theme = useTheme();
    return (
        <TouchableOpacity activeOpacity={0.6} onPress={onPress} style={[styles.iconBtn, style]}>
            <Icon name={name} size={size} color={color || theme.text} />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    // Gradient
    gradientBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderRadius: 12,
        ...Shadows.float,
    },
    gradientBtnText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.bold,
        color: '#FFFFFF',
    },
    // Solid
    solidBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderRadius: 12,
    },
    solidBtnSmall: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: 8,
    },
    solidBtnText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
        color: '#FFFFFF',
    },
    solidBtnTextSmall: {
        fontSize: FontSize.sm,
    },
    // Outline
    outlineBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md - 1,
        paddingHorizontal: Spacing.lg,
        borderRadius: 12,
        borderWidth: 1.5,
    },
    outlineBtnSmall: {
        paddingVertical: Spacing.sm - 1,
        paddingHorizontal: Spacing.md,
        borderRadius: 8,
    },
    outlineBtnText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
    },
    outlineBtnTextSmall: {
        fontSize: FontSize.sm,
    },
    // Text
    textBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.xs,
    },
    textBtnText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
    },
    // Icon
    iconBtn: {
        padding: Spacing.sm,
        borderRadius: 10,
    },
});
