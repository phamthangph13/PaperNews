import React from 'react';
import { View, Text, TextInput as RNTextInput, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing, BorderRadius } from '../../constants/spacing';

interface TextInputProps {
    label?: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    secureTextEntry?: boolean;
    error?: string;
    style?: ViewStyle;
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    keyboardType?: 'default' | 'email-address' | 'numeric';
}

export function TextInput({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry,
    error,
    style,
    autoCapitalize = 'none',
    keyboardType = 'default',
}: TextInputProps) {
    const theme = useTheme();

    return (
        <View style={[styles.container, style]}>
            {label && (
                <Text style={[styles.label, { color: theme.secondary }]}>{label}</Text>
            )}
            <RNTextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={theme.muted}
                secureTextEntry={secureTextEntry}
                autoCapitalize={autoCapitalize}
                keyboardType={keyboardType}
                style={[
                    styles.input,
                    {
                        color: theme.text,
                        borderColor: error ? theme.danger : theme.border,
                        backgroundColor: theme.surface,
                    },
                ]}
            />
            {error && (
                <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>
            )}
        </View>
    );
}

interface TextAreaProps {
    label?: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    numberOfLines?: number;
    style?: ViewStyle;
}

export function TextArea({
    label,
    value,
    onChangeText,
    placeholder,
    numberOfLines = 5,
    style,
}: TextAreaProps) {
    const theme = useTheme();

    return (
        <View style={[styles.container, style]}>
            {label && (
                <Text style={[styles.label, { color: theme.secondary }]}>{label}</Text>
            )}
            <RNTextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={theme.muted}
                multiline
                numberOfLines={numberOfLines}
                textAlignVertical="top"
                style={[
                    styles.input,
                    styles.textArea,
                    {
                        color: theme.text,
                        borderColor: theme.border,
                        backgroundColor: theme.surface,
                        minHeight: numberOfLines * 24,
                    },
                ]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.md,
    },
    label: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
        marginBottom: Spacing.xs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderWidth: 1,
        borderRadius: BorderRadius.sm,
    },
    textArea: {
        paddingTop: Spacing.sm,
    },
    error: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        marginTop: Spacing.xxs,
    },
});
