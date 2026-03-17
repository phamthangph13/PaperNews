import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ColorValue } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../hooks/useTheme';
import { Icon, IconName } from './Icon';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';
import { Shadows } from '../../constants/shadows';
import { Gradients } from '../../constants/gradients';
import { Palette } from '../../constants/colors';

// === Category Pill ===
interface CategoryPillProps {
    label: string;
    active?: boolean;
    icon?: IconName;
    onPress?: () => void;
}

export function CategoryPill({ label, active = false, icon, onPress }: CategoryPillProps) {
    const theme = useTheme();

    if (active) {
        return (
            <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
                <LinearGradient
                    colors={[...Gradients.accent] as [ColorValue, ColorValue, ...ColorValue[]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.pill}
                >
                    {icon && <Icon name={icon} size={14} color="#FFF" style={{ marginRight: 4 }} />}
                    <Text style={styles.pillTextActive}>{label}</Text>
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            style={[styles.pill, { backgroundColor: theme.surfaceElevated, borderColor: theme.border, borderWidth: 1 }]}
        >
            {icon && <Icon name={icon} size={14} color={theme.muted} style={{ marginRight: 4 }} />}
            <Text style={[styles.pillText, { color: theme.secondary }]}>{label}</Text>
        </TouchableOpacity>
    );
}

// === Stat Card ===
interface StatCardProps {
    label: string;
    value: string | number;
    icon?: IconName;
    trend?: 'up' | 'down' | 'neutral';
}

export function StatCard({ label, value, icon, trend }: StatCardProps) {
    const theme = useTheme();
    const trendColor = trend === 'up' ? theme.success : trend === 'down' ? theme.error : theme.muted;

    return (
        <View style={[styles.statCard, { backgroundColor: theme.card }, Shadows.card]}>
            <View style={styles.statHeader}>
                {icon && (
                    <View style={[styles.statIconWrap, { backgroundColor: theme.accentLight }]}>
                        <Icon name={icon} size={16} color={theme.accent} />
                    </View>
                )}
                {trend && (
                    <Icon
                        name={trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'remove'}
                        size={16}
                        color={trendColor}
                    />
                )}
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
            <Text style={[styles.statLabel, { color: theme.muted }]}>{label}</Text>
        </View>
    );
}

// === Avatar ===
interface AvatarProps {
    name: string;
    imageUrl?: string;
    size?: number;
    showBorder?: boolean;
}

export function Avatar({ name, imageUrl, size = 40, showBorder = false }: AvatarProps) {
    const theme = useTheme();
    const initials = (name || '?').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const avatarStyle = {
        width: size,
        height: size,
        borderRadius: size / 2,
    };

    if (imageUrl) {
        return (
            <View style={showBorder ? [styles.avatarBorder, { borderColor: theme.accent, borderRadius: (size + 4) / 2 }] : undefined}>
                <Image source={{ uri: imageUrl }} style={avatarStyle} />
            </View>
        );
    }

    return (
        <View style={showBorder ? [styles.avatarBorder, { borderColor: theme.accent, borderRadius: (size + 4) / 2 }] : undefined}>
            <LinearGradient
                colors={[...Gradients.accent] as [ColorValue, ColorValue, ...ColorValue[]]}
                style={[avatarStyle, styles.avatarGradient]}
            >
                <Text style={[styles.avatarText, { fontSize: size * 0.38 }]}>{initials}</Text>
            </LinearGradient>
        </View>
    );
}

// === Section Header ===
interface SectionHeaderProps {
    title: string;
    actionText?: string;
    onAction?: () => void;
}

export function SectionHeader({ title, actionText, onAction }: SectionHeaderProps) {
    const theme = useTheme();
    return (
        <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
            {actionText && (
                <TouchableOpacity onPress={onAction}>
                    <Text style={[styles.sectionAction, { color: theme.accent }]}>{actionText}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

// === Divider ===
export function Divider() {
    const theme = useTheme();
    return <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />;
}

// === Badge ===
interface BadgeProps {
    text: string;
    variant?: 'accent' | 'success' | 'warning' | 'error' | 'muted';
}

export function Badge({ text, variant = 'accent' }: BadgeProps) {
    const theme = useTheme();
    const bgMap = {
        accent: theme.accentLight,
        success: '#DCFCE7',
        warning: '#FEF3C7',
        error: '#FEE2E2',
        muted: theme.borderLight,
    };
    const colorMap = {
        accent: theme.accent,
        success: '#16A34A',
        warning: '#D97706',
        error: '#DC2626',
        muted: theme.muted,
    };

    return (
        <View style={[styles.badge, { backgroundColor: bgMap[variant] }]}>
            <Text style={[styles.badgeText, { color: colorMap[variant] }]}>{text}</Text>
        </View>
    );
}

// === Empty State ===
interface EmptyStateProps {
    icon?: IconName;
    title: string;
    description?: string;
    message?: string; // alias for description
    actionText?: string;
    onAction?: () => void;
}

export function EmptyState({ icon = 'information-circle-outline', title, description, message, actionText, onAction }: EmptyStateProps) {
    const theme = useTheme();
    const desc = description || message;
    return (
        <View style={styles.emptyState}>
            <View style={[styles.emptyIconWrap, { backgroundColor: theme.accentLight }]}>
                <Icon name={icon} size={36} color={theme.accent} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>{title}</Text>
            {desc ? <Text style={[styles.emptyDesc, { color: theme.secondary }]}>{desc}</Text> : null}
            {actionText && onAction && (
                <TouchableOpacity onPress={onAction} style={[styles.emptyActionBtn, { borderColor: theme.accent }]}>
                    <Text style={[styles.emptyActionText, { color: theme.accent }]}>{actionText}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    // Pill
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 20,
        marginRight: Spacing.sm,
    },
    pillText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
    },
    pillTextActive: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
        color: '#FFFFFF',
    },
    // Stat
    statCard: {
        flex: 1,
        borderRadius: 12,
        padding: Spacing.md,
        marginHorizontal: Spacing.xxs,
    },
    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    statIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statValue: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['2xl'],
        fontWeight: FontWeight.bold,
        marginBottom: Spacing.xxs,
    },
    statLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    // Avatar
    avatarBorder: {
        borderWidth: 2,
        padding: 1,
    },
    avatarGradient: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontFamily: FontFamily.sans,
        fontWeight: FontWeight.bold,
        color: '#FFFFFF',
    },
    // Section Header
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
    },
    sectionTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
    },
    sectionAction: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
    },
    // Divider
    divider: {
        height: StyleSheet.hairlineWidth,
        marginHorizontal: Spacing.lg,
    },
    // Badge
    badge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xxs,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    badgeText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.xxs,
        fontWeight: FontWeight.semibold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    // Empty State
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing['3xl'],
    },
    emptyIconWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
    },
    emptyTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        marginBottom: Spacing.sm,
        textAlign: 'center',
    },
    emptyDesc: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        lineHeight: FontSize.base * LineHeight.relaxed,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    emptyActionBtn: {
        borderWidth: 1.5,
        borderRadius: 10,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
    },
    emptyActionText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
    },
});
