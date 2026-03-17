import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { Badge, EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { formatDate } from '../../src/utils/formatters';
import { ArticleStatus, Article } from '../../src/types/article';
import { useConfirm } from '../../src/components/shared/ConfirmDialog';

type FilterTab = 'all' | ArticleStatus;

export default function AuthorArticlesScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { confirm } = useConfirm();
    const fetchArticles = useArticleStore((s) => s.fetchArticles);
    const articles = useArticleStore((s) => s.articles);
    const isLoading = useArticleStore((s) => s.isLoading);
    const deleteArticle = useArticleStore((s) => s.deleteArticle);
    const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
    const [refreshing, setRefreshing] = useState(false);

    const loadArticles = useCallback(async () => {
        const params: any = { sortBy: 'updatedAt', sortOrder: 'desc' };
        if (activeFilter !== 'all') {
            params.status = activeFilter;
        }
        await fetchArticles(params);
    }, [activeFilter]);

    useEffect(() => {
        loadArticles();
    }, [loadArticles]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadArticles();
        setRefreshing(false);
    }, [loadArticles]);

    const handleDelete = (article: Article) => {
        confirm({
            title: 'Xóa bài viết',
            message: `Bạn có chắc muốn xóa "${article.title}"?`,
            confirmText: 'Xóa',
            destructive: true,
            onConfirm: async () => {
                await deleteArticle(article.id);
                loadArticles();
            },
        });
    };

    const filters: { key: FilterTab; label: string }[] = [
        { key: 'all', label: 'Tất cả' },
        { key: 'published', label: 'Đã đăng' },
        { key: 'draft', label: 'Nháp' },
        { key: 'pending', label: 'Chờ duyệt' },
        { key: 'rejected', label: 'Bị từ chối' },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Bài viết của tôi" showBack />

            {/* Filter tabs */}
            <View style={[styles.filterRow, { borderBottomColor: theme.border }]}>
                {filters.map((f) => (
                    <TouchableOpacity
                        key={f.key}
                        onPress={() => setActiveFilter(f.key)}
                        style={[
                            styles.filterTab,
                            activeFilter === f.key && { borderBottomColor: theme.text, borderBottomWidth: 2 },
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                { color: activeFilter === f.key ? theme.text : theme.muted },
                            ]}
                        >
                            {f.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {isLoading && !refreshing ? (
                <ActivityIndicator style={{ marginTop: Spacing['3xl'] }} color={theme.accent} />
            ) : articles.length === 0 ? (
                <EmptyState title="Không có bài viết" message="Không có bài viết nào trong mục này" />
            ) : (
                <FlatList
                    data={articles}
                    keyExtractor={(item) => item.id}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.articleRow, { borderBottomColor: theme.border }]}
                            onPress={() => router.push(`/article/${item.id}`)}
                        >
                            <View style={styles.articleInfo}>
                                <Text style={[styles.articleTitle, { color: theme.text }]} numberOfLines={2}>
                                    {item.title}
                                </Text>
                                <View style={styles.articleMeta}>
                                    <Text style={[styles.articleDate, { color: theme.muted }]}>
                                        {formatDate(item.updatedAt)}
                                    </Text>
                                    <View style={{ marginLeft: Spacing.xs }}><Badge text={item.status} /></View>
                                </View>
                            </View>

                            <View style={styles.rowActions}>
                                <TouchableOpacity
                                    onPress={() => router.push(`/(author)/edit/${item.id}`)}
                                    style={styles.editButton}
                                >
                                    <Text style={[styles.editText, { color: theme.accent }]}>Sửa</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => handleDelete(item)}
                                    style={styles.editButton}
                                >
                                    <Text style={[styles.editText, { color: theme.error }]}>Xóa</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    )}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    filterRow: {
        flexDirection: 'row',
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    filterTab: {
        flex: 1,
        paddingVertical: Spacing.sm,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    filterText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
    },
    articleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    articleInfo: {
        flex: 1,
        marginRight: Spacing.md,
    },
    articleTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
        marginBottom: Spacing.xxs,
    },
    articleMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    articleDate: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
    },
    rowActions: {
        flexDirection: 'row',
        gap: Spacing.xs,
    },
    editButton: {
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.xs,
    },
    editText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
    },
    listContent: { paddingBottom: Spacing['3xl'] },
});
