import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../src/hooks/useTheme';
import { notificationApi, Notification } from '../src/services/notificationApi';
import { AppHeader } from '../src/components/shared/AppHeader';
import { EmptyState } from '../src/components/shared/UIComponents';
import { Icon } from '../src/components/shared/Icon';
import { FontFamily, FontSize, FontWeight } from '../src/constants/typography';
import { Spacing } from '../src/constants/spacing';
import { Palette } from '../src/constants/colors';

const typeConfig: Record<string, { icon: string; color: string; label: string }> = {
    like: { icon: 'heart', color: '#EF4444', label: 'Thích' },
    comment: { icon: 'chatbubble', color: '#3B82F6', label: 'Bình luận' },
    follow: { icon: 'person-add', color: '#8B5CF6', label: 'Theo dõi' },
    article_approved: { icon: 'checkmark-circle', color: '#22C55E', label: 'Duyệt bài' },
    article_rejected: { icon: 'close-circle', color: '#EF4444', label: 'Từ chối' },
    new_article: { icon: 'newspaper', color: '#F59E0B', label: 'Bài mới' },
    comment_reply: { icon: 'chatbubbles', color: '#06B6D4', label: 'Trả lời' },
    author_approved: { icon: 'ribbon', color: '#22C55E', label: 'Tác giả' },
    author_rejected: { icon: 'ribbon', color: '#EF4444', label: 'Tác giả' },
    system: { icon: 'information-circle', color: '#6B7280', label: 'Hệ thống' },
};

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Vừa xong';
    if (mins < 60) return `${mins} phút trước`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} giờ trước`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} ngày trước`;
    return new Date(dateStr).toLocaleDateString('vi-VN');
}

export default function NotificationsScreen() {
    const theme = useTheme();
    const router = useRouter();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await notificationApi.list({ page: 1, limit: 50 });
            setNotifications(res.data.data.notifications);
            setUnreadCount(res.data.data.unreadCount);
        } catch {
            /* ignore */
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchNotifications();
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationApi.markAllRead();
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch {
            /* ignore */
        }
    };

    const handlePress = async (item: Notification) => {
        // Mark as read
        if (!item.isRead) {
            try {
                await notificationApi.markRead(item.id);
                setNotifications((prev) =>
                    prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
                );
                setUnreadCount((c) => Math.max(0, c - 1));
            } catch {
                /* ignore */
            }
        }

        // Navigate based on type
        if (item.relatedArticle?.id) {
            router.push(`/article/${item.relatedArticle.id}`);
        } else if (item.relatedUser?.id) {
            router.push(`/author-profile/${item.relatedUser.id}`);
        }
    };

    const renderItem = ({ item }: { item: Notification }) => {
        const config = typeConfig[item.type] || typeConfig.system;

        return (
            <TouchableOpacity
                style={[
                    styles.notifItem,
                    { backgroundColor: item.isRead ? 'transparent' : theme.accentLight + '30' },
                    { borderBottomColor: theme.borderLight },
                ]}
                onPress={() => handlePress(item)}
                activeOpacity={0.7}
            >
                {/* Icon */}
                <View style={[styles.iconCircle, { backgroundColor: config.color + '18' }]}>
                    <Icon name={config.icon as any} size={20} color={config.color} />
                </View>

                {/* Content */}
                <View style={styles.notifContent}>
                    <Text
                        style={[
                            styles.notifMessage,
                            { color: theme.text },
                            !item.isRead && { fontFamily: FontFamily.sansBold, fontWeight: FontWeight.bold },
                        ]}
                        numberOfLines={2}
                    >
                        {item.message}
                    </Text>
                    <Text style={[styles.notifTime, { color: theme.muted }]}>
                        {timeAgo(item.createdAt)}
                    </Text>
                </View>

                {/* Unread dot */}
                {!item.isRead && <View style={[styles.unreadDot, { backgroundColor: theme.accent }]} />}
            </TouchableOpacity>
        );
    };

    const HeaderRight = unreadCount > 0 ? (
        <TouchableOpacity onPress={handleMarkAllRead} style={styles.markAllBtn}>
            <Text style={[styles.markAllText, { color: theme.accent }]}>Đọc tất cả</Text>
        </TouchableOpacity>
    ) : undefined;

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Thông báo" showBack />
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={theme.accent} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Thông báo" showBack rightComponent={HeaderRight} />
            {notifications.length === 0 ? (
                <EmptyState
                    title="Không có thông báo"
                    message="Bạn sẽ nhận thông báo khi có hoạt động mới"
                />
            ) : (
                <FlatList
                    data={notifications}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            tintColor={theme.accent}
                        />
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { paddingBottom: Spacing['3xl'] },

    notifItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },

    iconCircle: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: 'center',
        alignItems: 'center',
    },

    notifContent: {
        flex: 1,
        marginLeft: Spacing.sm,
        marginRight: Spacing.xs,
    },
    notifMessage: {
        fontSize: FontSize.sm,
        fontFamily: FontFamily.sans,
        lineHeight: 18,
    },
    notifTime: {
        fontSize: FontSize.xs,
        fontFamily: FontFamily.sans,
        marginTop: 3,
    },

    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },

    markAllBtn: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    markAllText: {
        fontSize: FontSize.sm,
        fontFamily: FontFamily.sansMedium,
        fontWeight: FontWeight.medium,
    },
});
