import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useTheme } from '../../src/hooks/useTheme';
import { statsApi, AuthorStats } from '../../src/services/statsApi';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Shadows } from '../../src/constants/shadows';
import { Icon } from '../../src/components/shared/Icon';
import { SectionHeader, Divider } from '../../src/components/shared/UIComponents';
import { DonutChart, HorizontalBarChart, MiniStat, DonutSegment, BarItem } from '../../src/components/shared/Charts';

// Palette for charts
const CHART_COLORS = {
    published: '#22C55E',
    pending: '#F59E0B',
    draft: '#60A5FA',
    rejected: '#EF4444',
    views: '#8B5CF6',
    bookmarks: '#EC4899',
    comments: '#14B8A6',
    followers: '#F97316',
};

export default function AuthorStatsScreen() {
    const theme = useTheme();
    const [stats, setStats] = useState<AuthorStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const fetchStats = async (isRefresh = false) => {
        try {
            if (!isRefresh) setLoading(true);
            setError('');
            const res = await statsApi.getAuthorStats();
            setStats(res.data.data);
        } catch (e: any) {
            setError(e?.message || 'Không thể tải thống kê');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchStats(true);
    };

    if (loading) {
        return (
            <View style={[styles.center, { backgroundColor: theme.bg }]}>
                <ActivityIndicator size="large" color={theme.accent} />
            </View>
        );
    }

    if (error || !stats) {
        return (
            <View style={[styles.center, { backgroundColor: theme.bg }]}>
                <Icon name="alert-circle-outline" size={48} color={theme.error} />
                <Text style={[styles.errorText, { color: theme.error }]}>{error || 'Lỗi'}</Text>
            </View>
        );
    }

    // Donut segments for article distribution
    const articleSegments: DonutSegment[] = [
        { label: 'Đã xuất bản', value: stats.publishedArticles, color: CHART_COLORS.published },
        { label: 'Chờ duyệt', value: stats.pendingArticles, color: CHART_COLORS.pending },
        { label: 'Bản nháp', value: stats.draftArticles, color: CHART_COLORS.draft },
        { label: 'Bị từ chối', value: stats.rejectedArticles, color: CHART_COLORS.rejected },
    ];

    // Bar items for engagement
    const engagementBars: BarItem[] = [
        { label: 'Lượt xem', value: stats.totalViews, color: CHART_COLORS.views },
        { label: 'Lượt lưu', value: stats.totalBookmarks, color: CHART_COLORS.bookmarks },
        { label: 'Bình luận', value: stats.totalComments, color: CHART_COLORS.comments },
        { label: 'Người theo dõi', value: stats.followerCount, color: CHART_COLORS.followers },
    ];

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.bg }]}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />}
            showsVerticalScrollIndicator={false}
        >
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Thống kê</Text>
                <Text style={[styles.headerSubtitle, { color: theme.muted }]}>
                    Tổng quan hoạt động của bạn
                </Text>
            </View>

            {/* Overview mini stats row */}
            <View style={styles.miniStatRow}>
                <MiniStat
                    label="Tổng bài"
                    value={stats.totalArticles}
                    color={CHART_COLORS.published}
                />
                <MiniStat
                    label="Lượt xem"
                    value={stats.totalViews}
                    color={CHART_COLORS.views}
                />
            </View>
            <View style={[styles.miniStatRow, { marginTop: Spacing.xs }]}>
                <MiniStat
                    label="Người theo dõi"
                    value={stats.followerCount}
                    color={CHART_COLORS.followers}
                />
                <MiniStat
                    label="Lượt lưu"
                    value={stats.totalBookmarks}
                    color={CHART_COLORS.bookmarks}
                />
            </View>

            {/* Article Distribution */}
            <View style={[styles.card, { backgroundColor: theme.card }, Shadows.card]}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Phân bố bài viết</Text>
                <Divider />
                <DonutChart
                    segments={articleSegments}
                    centerValue={stats.totalArticles}
                    centerLabel="Tổng"
                />
            </View>

            {/* Engagement */}
            <View style={[styles.card, { backgroundColor: theme.card }, Shadows.card]}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Tương tác</Text>
                <Divider />
                <View style={styles.cardBody}>
                    <HorizontalBarChart items={engagementBars} barHeight={10} />
                </View>
            </View>

            <View style={{ height: Spacing['4xl'] }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { paddingBottom: Spacing['3xl'] },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    errorText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        marginTop: Spacing.md,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing['2xl'],
        paddingBottom: Spacing.md,
    },
    headerTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['3xl'],
        fontWeight: FontWeight.bold,
    },
    headerSubtitle: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        marginTop: Spacing.xxs,
    },
    miniStatRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
    },
    card: {
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.lg,
        borderRadius: 16,
        overflow: 'hidden',
    },
    cardTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        paddingHorizontal: Spacing.md,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.sm,
    },
    cardBody: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
    },
});
