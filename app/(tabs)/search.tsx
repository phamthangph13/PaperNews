import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { TextInput } from '../../src/components/shared/Inputs';
import { ArticleCard } from '../../src/components/shared/ArticleCard';
import { EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Article } from '../../src/types/article';

export default function SearchScreen() {
    const theme = useTheme();
    const router = useRouter();
    const getPublishedArticles = useArticleStore((s) => s.getPublishedArticles);
    const [query, setQuery] = useState('');

    const results = useMemo(() => {
        if (!query.trim()) return [];
        const q = query.toLowerCase();
        return getPublishedArticles().filter(
            (a) =>
                a.title.toLowerCase().includes(q) ||
                a.excerpt.toLowerCase().includes(q) ||
                a.authorName.toLowerCase().includes(q) ||
                a.category.toLowerCase().includes(q)
        );
    }, [query, getPublishedArticles]);

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>Tìm kiếm</Text>
            </View>

            <View style={styles.searchBox}>
                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Nhập từ khóa..."
                    autoCapitalize="none"
                />
            </View>

            {query.trim() === '' ? (
                <View style={styles.hintContainer}>
                    <Text style={[styles.hint, { color: theme.muted }]}>
                        Tìm bài viết theo tiêu đề, nội dung, tác giả hoặc chuyên mục
                    </Text>
                </View>
            ) : results.length === 0 ? (
                <EmptyState
                    title="Không tìm thấy"
                    message={`Không có kết quả cho "${query}"`}
                />
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <ArticleCard article={item} onPress={handleArticlePress} variant="compact" />
                    )}
                    ListHeaderComponent={
                        <Text style={[styles.resultCount, { color: theme.muted }]}>
                            {results.length} kết quả
                        </Text>
                    }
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
        paddingBottom: Spacing.sm,
    },
    title: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['2xl'],
        fontWeight: FontWeight.bold,
    },
    searchBox: {
        paddingHorizontal: Spacing.lg,
    },
    hintContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing['2xl'],
    },
    hint: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        textAlign: 'center',
        lineHeight: 20,
    },
    resultCount: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});
