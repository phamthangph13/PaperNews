import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { ArticleCard } from '../../src/components/shared/ArticleCard';
import { EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Article } from '../../src/types/article';

export default function BookmarksScreen() {
    const theme = useTheme();
    const router = useRouter();
    const articles = useArticleStore((s) => s.articles);
    const bookmarkedIds = useArticleStore((s) => s.bookmarkedIds);

    const bookmarkedArticles = articles.filter((a) => bookmarkedIds.includes(a.id));

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>Đã lưu</Text>
                <Text style={[styles.subtitle, { color: theme.muted }]}>
                    {bookmarkedArticles.length} bài viết
                </Text>
            </View>

            {bookmarkedArticles.length === 0 ? (
                <EmptyState
                    title="Chưa có bài viết nào"
                    message="Lưu bài viết yêu thích để đọc sau"
                />
            ) : (
                <FlatList
                    data={bookmarkedArticles}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <ArticleCard article={item} onPress={handleArticlePress} />
                    )}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.md,
    },
    title: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['2xl'],
        fontWeight: FontWeight.bold,
    },
    subtitle: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        marginTop: Spacing.xxs,
    },
    listContent: {
        paddingBottom: Spacing['3xl'],
    },
});
