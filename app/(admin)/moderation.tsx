import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { articleApi } from '../../src/services/articleApi';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { EmptyState } from '../../src/components/shared/UIComponents';
import { SolidButton, TextButton } from '../../src/components/shared/Buttons';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { formatDate } from '../../src/utils/formatters';
import { Article } from '../../src/types/article';
import { useConfirm } from '../../src/components/shared/ConfirmDialog';
import { useToast } from '../../src/components/shared/ToastProvider';

export default function AdminModerationScreen() {
    const theme = useTheme();
    const { confirm } = useConfirm();
    const toast = useToast();
    const [pending, setPending] = useState<Article[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchPending = useCallback(async () => {
        try {
            const res = await articleApi.list({ status: 'pending', limit: 50 });
            setPending(res.data.data.articles);
        } catch {
            /* silent */
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchPending();
    }, [fetchPending]);

    const handleApprove = (id: string) => {
        confirm({
            title: 'Duyệt bài',
            message: 'Bạn có chắc muốn duyệt bài viết này?',
            confirmText: 'Duyệt',
            onConfirm: async () => {
                try {
                    await articleApi.updateStatus(id, 'published');
                    setPending((prev) => prev.filter((a) => a.id !== id));
                } catch {
                    toast.error('Không thể duyệt bài viết');
                }
            },
        });
    };

    const handleReject = (id: string) => {
        confirm({
            title: 'Từ chối',
            message: 'Bạn có chắc muốn từ chối bài viết này?',
            confirmText: 'Từ chối',
            destructive: true,
            onConfirm: async () => {
                try {
                    await articleApi.updateStatus(id, 'rejected');
                    setPending((prev) => prev.filter((a) => a.id !== id));
                } catch {
                    toast.error('Không thể từ chối bài viết');
                }
            },
        });
    };

    const renderItem = ({ item }: { item: Article }) => {
        const catName = typeof item.category === 'object' ? item.category.name : '';
        const authorName = typeof item.author === 'object' ? item.author.name : '';

        return (
            <View style={[styles.card, { borderBottomColor: theme.border }]}>
                {catName ? (
                    <Text style={[styles.category, { color: theme.accent }]}>{catName}</Text>
                ) : null}
                <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
                <Text style={[styles.excerpt, { color: theme.secondary }]} numberOfLines={2}>
                    {item.excerpt}
                </Text>
                <Text style={[styles.meta, { color: theme.muted }]}>
                    {authorName ? `${authorName} · ` : ''}
                    {formatDate(item.publishedAt || item.createdAt || '')}
                </Text>

                <View style={styles.actions}>
                    <SolidButton title="Duyệt" onPress={() => handleApprove(item.id)} />
                    <TextButton
                        title="Từ chối"
                        onPress={() => handleReject(item.id)}
                        color={theme.error}
                        style={{ marginTop: Spacing.xs }}
                    />
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Duyệt bài viết" showBack />
                <ActivityIndicator style={{ marginTop: Spacing['3xl'] }} color={theme.accent} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Duyệt bài viết" showBack />

            {pending.length === 0 ? (
                <EmptyState
                    title="Không có bài chờ duyệt"
                    message="Tất cả bài viết đã được xử lý"
                />
            ) : (
                <FlatList
                    data={pending}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchPending(); }} />
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    listContent: { paddingBottom: Spacing['3xl'] },
    card: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.lg,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    category: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: Spacing.xs,
    },
    title: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        lineHeight: FontSize.lg * LineHeight.tight,
        marginBottom: Spacing.xs,
    },
    excerpt: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        lineHeight: FontSize.sm * LineHeight.relaxed,
        marginBottom: Spacing.xs,
    },
    meta: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        marginBottom: Spacing.md,
    },
    actions: {
        marginTop: Spacing.xs,
    },
});
