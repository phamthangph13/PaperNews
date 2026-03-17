import React from 'react';
import { View, TextInput as RNTextInput, Text, StyleSheet, TextInputProps, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Icon, IconName } from './Icon';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    icon?: IconName;
    containerStyle?: ViewStyle;
}

export function TextInput({ label, error, icon, containerStyle, style, ...props }: InputProps) {
    const theme = useTheme();
    const [focused, setFocused] = React.useState(false);

    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={[styles.label, { color: theme.secondary }]}>{label}</Text>}
            <View style={[
                styles.inputWrap,
                {
                    backgroundColor: theme.surfaceElevated,
                    borderColor: error ? theme.error : focused ? theme.accent : theme.border,
                },
                focused && styles.inputWrapFocused,
            ]}>
                {icon && (
                    <Icon
                        name={icon}
                        size={18}
                        color={focused ? theme.accent : theme.muted}
                        style={styles.inputIcon}
                    />
                )}
                <RNTextInput
                    {...props}
                    style={[styles.input, { color: theme.text }, style]}
                    placeholderTextColor={theme.muted}
                    onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
                    onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
                />
            </View>
            {error && <Text style={[styles.error, { color: theme.error }]}>{error}</Text>}
        </View>
    );
}

// === Search Input ===
interface SearchInputProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    onClear?: () => void;
    style?: ViewStyle;
}

export function SearchInput({ value, onChangeText, placeholder = 'Tìm kiếm...', onClear, style }: SearchInputProps) {
    const theme = useTheme();
    const [focused, setFocused] = React.useState(false);

    return (
        <View style={[
            styles.searchWrap,
            {
                backgroundColor: theme.surfaceElevated,
                borderColor: focused ? theme.accent : theme.border,
            },
            focused && { borderWidth: 1.5 },
            style,
        ]}>
            <Icon name="search" size={18} color={focused ? theme.accent : theme.muted} style={styles.searchIcon} />
            <RNTextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={theme.muted}
                style={[styles.searchInput, { color: theme.text }]}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
            />
            {value.length > 0 && onClear && (
                <Icon name="close-circle" size={18} color={theme.muted} style={styles.searchClear} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.md,
    },
    label: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
        marginBottom: Spacing.xs,
    },
    inputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: Spacing.md,
    },
    inputWrapFocused: {
        borderWidth: 1.5,
    },
    inputIcon: {
        marginRight: Spacing.sm,
    },
    input: {
        flex: 1,
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        paddingVertical: Spacing.md,
    },
    error: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
        marginTop: Spacing.xxs,
    },
    // Search
    searchWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: Spacing.md,
        marginHorizontal: Spacing.lg,
    },
    searchIcon: {
        marginRight: Spacing.sm,
    },
    searchInput: {
        flex: 1,
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        paddingVertical: Spacing.md,
    },
    searchClear: {
        marginLeft: Spacing.sm,
    },
});
