import React from 'react';
import { Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing, BorderRadius } from '../../constants/spacing';

interface TextButtonProps {
    title: string;
    onPress: () => void;
    color?: string;
    style?: ViewStyle;
}

export function TextButton({ title, onPress, color, style }: TextButtonProps) {
    const theme = useTheme();
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.6} style={[styles.container, style]}>
            <Text style={[styles.text, { color: color || theme.accent }]}>{title}</Text>
        </TouchableOpacity>
    );
}

interface SolidButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'danger';
    disabled?: boolean;
    style?: ViewStyle;
}

export function SolidButton({ title, onPress, variant = 'primary', disabled, style }: SolidButtonProps) {
    const theme = useTheme();
    const bgColor = variant === 'danger' ? theme.danger : theme.text;

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            disabled={disabled}
            style={[
                styles.solidContainer,
                { backgroundColor: disabled ? theme.muted : bgColor },
                style,
            ]}
        >
            <Text style={[styles.solidText, { color: theme.bg }]}>{title}</Text>
        </TouchableOpacity>
    );
}

interface OutlineButtonProps {
    title: string;
    onPress: () => void;
    color?: string;
    style?: ViewStyle;
}

export function OutlineButton({ title, onPress, color, style }: OutlineButtonProps) {
    const theme = useTheme();
    const borderColor = color || theme.text;

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            style={[styles.outlineContainer, { borderColor }, style]}
        >
            <Text style={[styles.outlineText, { color: borderColor }]}>{title}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.sm,
    },
    text: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.medium,
    },

    solidContainer: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xl,
        borderRadius: BorderRadius.sm,
        alignItems: 'center',
    },
    solidText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
    },

    outlineContainer: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg,
        borderRadius: BorderRadius.sm,
        borderWidth: 1.5,
        alignItems: 'center',
    },
    outlineText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.medium,
    },
});
