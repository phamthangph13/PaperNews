import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { StatCard, Divider } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { mockUsers } from '../../src/data/users';

export default function AdminDashboard() {
    const theme = useTheme();
    const router = useRouter();
    const articles = useArticleStore((s) => s.articles);
    const pendingArticles = articles.filter((a) => a.status === 'pending');

    const navItems = [
        { label: 'Quản lý người dùng', route: '/(admin)/users' },
        { label: 'Duyệt bài viết', route: '/(admin)/moderation', count: pendingArticles.length },
        { label: 'Quản lý chuyên mục', route: '/(admin)/categories' },
        { label: 'Yêu cầu Author', route: '/(admin)/author-requests' },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Admin Dashboard" showBack />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Stats */}
                <View style={styles.statsRow}>
                    <StatCard label="Người dùng" value={mockUsers.length} />
                    <View style={{ width: Spacing.sm }} />
                    <StatCard label="Bài viết" value={articles.length} />
                    <View style={{ width: Spacing.sm }} />
                    <StatCard label="Chờ duyệt" value={pendingArticles.length} />
                </View>

                <Divider />

                {/* Navigation */}
                <View style={styles.navSection}>
                    <Text style={[styles.sectionTitle, { color: theme.muted }]}>Quản trị</Text>
                    {navItems.map((item) => (
                        <TouchableOpacity
                            key={item.label}
                            style={[styles.navRow, { borderBottomColor: theme.border }]}
                            onPress={() => router.push(item.route as any)}
                        >
                            <Text style={[styles.navText, { color: theme.text }]}>{item.label}</Text>
                            <View style={styles.navRight}>
                                {item.count !== undefined && item.count > 0 && (
                                    <View style={[styles.countBadge, { backgroundColor: theme.accent }]}>
                                        <Text style={[styles.countText, { color: '#FFFFFF' }]}>{item.count}</Text>
                                    </View>
                                )}
                                <Text style={[styles.navArrow, { color: theme.muted }]}>→</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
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
        paddingVertical: Spacing.lg,
    },
    navSection: {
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
    navRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    navText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
    },
    navRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    countBadge: {
        borderRadius: 10,
        paddingHorizontal: Spacing.xs,
        paddingVertical: 2,
        minWidth: 20,
        alignItems: 'center',
    },
    countText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.semibold,
    },
    navArrow: {
        fontSize: FontSize.base,
    },
});
