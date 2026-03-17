import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useAuthStore } from '../../src/store/authStore';
import { useArticleStore } from '../../src/store/articleStore';
import { statsApi, AuthorStats } from '../../src/services/statsApi';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { StatCard, Divider } from '../../src/components/shared/UIComponents';
import { ArticleCard } from '../../src/components/shared/ArticleCard';
import { SolidButton, TextButton } from '../../src/components/shared/Buttons';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { formatNumber } from '../../src/utils/formatters';
import { Article } from '../../src/types/article';

export default function AuthorDashboard() {
    const theme = useTheme();
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const fetchArticles = useArticleStore((s) => s.fetchArticles);
    const articles = useArticleStore((s) => s.articles);
    const isLoadingArticles = useArticleStore((s) => s.isLoading);

    const [stats, setStats] = useState<AuthorStats | null>(null);
    const [isLoadingStats, setIsLoadingStats] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        try {
            const [statsRes] = await Promise.all([
                statsApi.getAuthorStats(),
                fetchArticles({ author: user?.id, limit: 5, sortBy: 'updatedAt', sortOrder: 'desc' }),
            ]);
            setStats(statsRes.data.data);
        } catch (err) {
            console.warn('Failed to load author stats', err);
        } finally {
            setIsLoadingStats(false);
        }
    }, [user?.id]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, [loadData]);

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    const isLoading = isLoadingStats || isLoadingArticles;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Author Dashboard" showBack />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {isLoading && !refreshing ? (
                    <ActivityIndicator style={{ marginTop: Spacing['3xl'] }} color={theme.accent} />
                ) : (
                    <>
                        {/* Stats */}
                        <View style={styles.statsRow}>
                            <StatCard
                                label="Bài viết"
                                value={stats?.totalArticles ?? 0}
                            />
                            <View style={{ width: Spacing.sm }} />
                            <StatCard
                                label="Lượt xem"
                                value={formatNumber(stats?.totalViews ?? 0)}
                            />
                            <View style={{ width: Spacing.sm }} />
                            <StatCard
                                label="Chờ duyệt"
                                value={stats?.pendingArticles ?? 0}
                            />
                        </View>

                        <View style={styles.statsRow}>
                            <StatCard
                                label="Đã đăng"
                                value={stats?.publishedArticles ?? 0}
                            />
                            <View style={{ width: Spacing.sm }} />
                            <StatCard
                                label="Bookmark"
                                value={formatNumber(stats?.totalBookmarks ?? 0)}
                            />
                            <View style={{ width: Spacing.sm }} />
                            <StatCard
                                label="Người theo dõi"
                                value={formatNumber(stats?.followerCount ?? 0)}
                            />
                        </View>

                        {/* Quick actions */}
                        <View style={styles.actions}>
                            <SolidButton
                                title="Viết bài mới"
                                onPress={() => router.push('/(author)/create')}
                            />
                            <TextButton
                                title="Xem tất cả bài viết →"
                                onPress={() => router.push('/(author)/articles')}
                                style={{ marginTop: Spacing.sm }}
                            />
                        </View>

                        <Divider />

                        {/* Recent articles */}
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: theme.muted }]}>Bài viết gần đây</Text>
                            {articles.length === 0 ? (
                                <Text style={[styles.emptyText, { color: theme.muted }]}>
                                    Chưa có bài viết nào
                                </Text>
                            ) : (
                                articles.slice(0, 5).map((article) => (
                                    <ArticleCard
                                        key={article.id}
                                        article={article}
                                        onPress={handleArticlePress}
                                        variant="compact"
                                    />
                                ))
                            )}
                        </View>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingBottom: Spacing['3xl'] },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.xs,
    },
    actions: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.lg,
    },
    section: {
        paddingTop: Spacing.md,
    },
    sectionTitle: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        textTransform: 'uppercase',
        letterSpacing: 1,
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.sm,
    },
    emptyText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        textAlign: 'center',
        paddingVertical: Spacing.xl,
    },
});
