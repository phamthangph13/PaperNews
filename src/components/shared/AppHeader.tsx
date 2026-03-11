import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';
import { Layout } from '../../constants/layout';

interface AppHeaderProps {
    title: string;
    showBack?: boolean;
    rightText?: string;
    onRightPress?: () => void;
}

export function AppHeader({ title, showBack, rightText, onRightPress }: AppHeaderProps) {
    const theme = useTheme();
    const router = useRouter();

    return (
        <View style={[styles.container, { backgroundColor: theme.bg, borderBottomColor: theme.border }]}>
            <View style={styles.left}>
                {showBack && (
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Text style={[styles.backText, { color: theme.secondary }]}>Quay lại</Text>
                    </TouchableOpacity>
                )}
            </View>

            <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
                {title}
            </Text>

            <View style={styles.right}>
                {rightText && onRightPress && (
                    <TouchableOpacity onPress={onRightPress}>
                        <Text style={[styles.rightText, { color: theme.accent }]}>{rightText}</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: Layout.headerHeight,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    left: {
        flex: 1,
        alignItems: 'flex-start',
    },
    title: {
        flex: 2,
        textAlign: 'center',
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.md,
        fontWeight: FontWeight.semibold,
    },
    right: {
        flex: 1,
        alignItems: 'flex-end',
    },
    backButton: {
        paddingVertical: Spacing.xs,
    },
    backText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
    },
    rightText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.medium,
    },
});
