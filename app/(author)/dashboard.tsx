import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useAuthStore } from '../../src/store/authStore';
import { useArticleStore } from '../../src/store/articleStore';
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
    const getArticlesByAuthor = useArticleStore((s) => s.getArticlesByAuthor);

    const myArticles = getArticlesByAuthor(user?.id || '');
    const published = myArticles.filter((a) => a.status === 'published');
    const pending = myArticles.filter((a) => a.status === 'pending');
    const drafts = myArticles.filter((a) => a.status === 'draft');
    const totalViews = published.reduce((sum, a) => sum + a.viewCount, 0);

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Author Dashboard" showBack />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Stats */}
                <View style={styles.statsRow}>
                    <StatCard label="Bài viết" value={myArticles.length} />
                    <View style={{ width: Spacing.sm }} />
                    <StatCard label="Lượt xem" value={formatNumber(totalViews)} />
                    <View style={{ width: Spacing.sm }} />
                    <StatCard label="Chờ duyệt" value={pending.length} />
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
                    {myArticles.slice(0, 3).map((article) => (
                        <ArticleCard
                            key={article.id}
                            article={article}
                            onPress={handleArticlePress}
                            variant="compact"
                        />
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
    actions: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.lg,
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
});
