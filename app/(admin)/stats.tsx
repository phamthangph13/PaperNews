import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useTheme } from '../../src/hooks/useTheme';
import { statsApi, AdminStats } from '../../src/services/statsApi';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Shadows } from '../../src/constants/shadows';
import { Icon } from '../../src/components/shared/Icon';
import { Divider } from '../../src/components/shared/UIComponents';
import { DonutChart, HorizontalBarChart, MiniStat, DonutSegment, BarItem } from '../../src/components/shared/Charts';

const ROLE_COLORS: Record<string, string> = {
    admin: '#EF4444',
    author: '#8B5CF6',
    reader: '#22C55E',
};

const ROLE_LABELS: Record<string, string> = {
    admin: 'Quản trị viên',
    author: 'Tác giả',
    reader: 'Độc giả',
};

const CATEGORY_COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#F59E0B', '#EF4444', '#22C55E', '#F97316'];

export default function AdminStatsScreen() {
    const theme = useTheme();
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const fetchStats = async (isRefresh = false) => {
        try {
            if (!isRefresh) setLoading(true);
            setError('');
            const res = await statsApi.getAdminStats();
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

    // Users by role donut
    const roleSegments: DonutSegment[] = (stats.usersByRole || []).map((r) => ({
        label: ROLE_LABELS[r._id] || r._id,
        value: r.count,
        color: ROLE_COLORS[r._id] || '#94A3B8',
    }));

    // Top categories bar chart
    const categoryBars: BarItem[] = (stats.topCategories || []).map((c, idx) => ({
        label: c.name,
        value: c.articleCount,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
    }));

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.bg }]}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />}
            showsVerticalScrollIndicator={false}
        >
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Quản trị</Text>
                <Text style={[styles.headerSubtitle, { color: theme.muted }]}>
                    Tổng quan hệ thống
                </Text>
            </View>

            {/* Overview stats */}
            <View style={styles.miniStatRow}>
                <MiniStat label="Người dùng" value={stats.totalUsers} color="#3B82F6" />
                <MiniStat label="Bài viết" value={stats.totalArticles} color="#8B5CF6" />
            </View>
            <View style={[styles.miniStatRow, { marginTop: Spacing.xs }]}>
                <MiniStat label="Danh mục" value={stats.totalCategories} color="#14B8A6" />
                <MiniStat
                    label="Chờ duyệt"
                    value={stats.pendingArticles}
                    color="#F59E0B"
                    subtitle={stats.pendingArticles > 0 ? 'Cần xử lý' : undefined}
                />
            </View>
            <View style={[styles.miniStatRow, { marginTop: Spacing.xs }]}>
                <MiniStat
                    label="Yêu cầu chờ"
                    value={stats.pendingRequests}
                    color="#EF4444"
                    subtitle={stats.pendingRequests > 0 ? 'Cần phê duyệt' : undefined}
                />
                <MiniStat label="Bài viết mới" value={stats.recentArticles} color="#22C55E" />
            </View>

            {/* Users by Role */}
            {roleSegments.length > 0 && (
                <View style={[styles.card, { backgroundColor: theme.card }, Shadows.card]}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>Người dùng theo vai trò</Text>
                    <Divider />
                    <DonutChart
                        segments={roleSegments}
                        centerValue={stats.totalUsers}
                        centerLabel="Tổng"
                    />
                </View>
            )}

            {/* Top Categories */}
            {categoryBars.length > 0 && (
                <View style={[styles.card, { backgroundColor: theme.card }, Shadows.card]}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>Top danh mục</Text>
                    <Divider />
                    <View style={styles.cardBody}>
                        <HorizontalBarChart items={categoryBars} barHeight={10} />
                    </View>
                </View>
            )}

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
