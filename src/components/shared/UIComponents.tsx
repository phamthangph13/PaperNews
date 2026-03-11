import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { ArticleStatus } from '../../types/article';

// Avatar — shows initial letter, no image/icon
interface AvatarProps {
    initial: string;
    size?: number;
    style?: ViewStyle;
}

export function Avatar({ initial, size = 40, style }: AvatarProps) {
    const theme = useTheme();
    return (
        <View
            style={[
                styles.avatar,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: theme.border,
                },
                style,
            ]}
        >
            <Text
                style={[
                    styles.avatarText,
                    { color: theme.text, fontSize: size * 0.4 },
                ]}
            >
                {initial.charAt(0).toUpperCase()}
            </Text>
        </View>
    );
}

// Divider — horizontal line
interface DividerProps {
    style?: ViewStyle;
}

export function Divider({ style }: DividerProps) {
    const theme = useTheme();
    return (
        <View style={[styles.divider, { backgroundColor: theme.border }, style]} />
    );
}

// Badge — status label
interface BadgeProps {
    status: ArticleStatus;
    style?: ViewStyle;
}

const statusLabels: Record<ArticleStatus, string> = {
    published: 'Đã đăng',
    draft: 'Nháp',
    pending: 'Chờ duyệt',
    rejected: 'Bị từ chối',
};

export function Badge({ status, style }: BadgeProps) {
    const theme = useTheme();

    const colorMap: Record<ArticleStatus, string> = {
        published: theme.success,
        draft: theme.muted,
        pending: theme.accent,
        rejected: theme.danger,
    };

    return (
        <View style={[styles.badge, { borderColor: colorMap[status] }, style]}>
            <Text style={[styles.badgeText, { color: colorMap[status] }]}>
                {statusLabels[status]}
            </Text>
        </View>
    );
}

// StatCard — showing a number with label
interface StatCardProps {
    label: string;
    value: string | number;
    style?: ViewStyle;
}

export function StatCard({ label, value, style }: StatCardProps) {
    const theme = useTheme();
    return (
        <View style={[styles.statCard, { borderColor: theme.border }, style]}>
            <Text style={[styles.statValue, { color: theme.text }]}>
                {value}
            </Text>
            <Text style={[styles.statLabel, { color: theme.muted }]}>
                {label}
            </Text>
        </View>
    );
}

// EmptyState — placeholder when no data
interface EmptyStateProps {
    title: string;
    message: string;
}

export function EmptyState({ title, message }: EmptyStateProps) {
    const theme = useTheme();
    return (
        <View style={styles.emptyContainer}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>{title}</Text>
            <Text style={[styles.emptyMessage, { color: theme.muted }]}>{message}</Text>
        </View>
    );
}

// CategoryPill — text-only tag
interface CategoryPillProps {
    name: string;
    isActive?: boolean;
    onPress?: () => void;
}

export function CategoryPill({ name, isActive, onPress }: CategoryPillProps) {
    const theme = useTheme();
    const Wrapper = onPress ? require('react-native').TouchableOpacity : View;

    return (
        <Wrapper
            onPress={onPress}
            activeOpacity={0.7}
            style={[
                styles.pill,
                {
                    borderColor: isActive ? theme.text : theme.border,
                    backgroundColor: isActive ? theme.text : 'transparent',
                },
            ]}
        >
            <Text
                style={[
                    styles.pillText,
                    { color: isActive ? theme.bg : theme.secondary },
                ]}
            >
                {name}
            </Text>
        </Wrapper>
    );
}

// ConfirmModal
interface ConfirmModalProps {
    visible: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel: () => void;
    variant?: 'default' | 'danger';
}

export function ConfirmModal({
    visible,
    title,
    message,
    confirmText = 'Xác nhận',
    cancelText = 'Hủy',
    onConfirm,
    onCancel,
    variant = 'default',
}: ConfirmModalProps) {
    const theme = useTheme();
    const { Modal, TouchableOpacity } = require('react-native');

    if (!visible) return null;

    return (
        <Modal transparent animationType="fade" visible={visible}>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>{title}</Text>
                    <Text style={[styles.modalMessage, { color: theme.secondary }]}>{message}</Text>
                    <View style={styles.modalActions}>
                        <TouchableOpacity onPress={onCancel} style={styles.modalButton}>
                            <Text style={[styles.modalCancel, { color: theme.muted }]}>{cancelText}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={onConfirm} style={styles.modalButton}>
                            <Text
                                style={[
                                    styles.modalConfirm,
                                    { color: variant === 'danger' ? theme.danger : theme.text },
                                ]}
                            >
                                {confirmText}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    // Avatar
    avatar: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontFamily: FontFamily.sansMedium,
        fontWeight: FontWeight.semibold,
    },

    // Divider
    divider: {
        height: StyleSheet.hairlineWidth,
        width: '100%',
    },

    // Badge
    badge: {
        borderWidth: 1,
        borderRadius: BorderRadius.sm,
        paddingVertical: 2,
        paddingHorizontal: Spacing.xs,
    },
    badgeText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
    },

    // StatCard
    statCard: {
        flex: 1,
        borderWidth: 1,
        borderRadius: BorderRadius.sm,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        alignItems: 'center',
    },
    statValue: {
        fontFamily: FontFamily.sansBold,
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        marginBottom: Spacing.xxs,
    },
    statLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    // EmptyState
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing['3xl'],
        paddingHorizontal: Spacing.xl,
    },
    emptyTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.semibold,
        marginBottom: Spacing.xs,
        textAlign: 'center',
    },
    emptyMessage: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        textAlign: 'center',
        lineHeight: 20,
    },

    // CategoryPill
    pill: {
        borderWidth: 1,
        borderRadius: BorderRadius.full,
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.md,
        marginRight: Spacing.xs,
    },
    pillText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
    },

    // ConfirmModal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing['2xl'],
    },
    modalContent: {
        width: '100%',
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.xl,
        paddingHorizontal: Spacing.lg,
    },
    modalTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        marginBottom: Spacing.xs,
    },
    modalMessage: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        lineHeight: 22,
        marginBottom: Spacing.xl,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: Spacing.lg,
    },
    modalButton: {
        paddingVertical: Spacing.xs,
    },
    modalCancel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.medium,
    },
    modalConfirm: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
    },
});
