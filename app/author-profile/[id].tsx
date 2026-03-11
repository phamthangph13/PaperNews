import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { ArticleCard } from '../../src/components/shared/ArticleCard';
import { EmptyState } from '../../src/components/shared/UIComponents';
import { Spacing } from '../../src/constants/spacing';
import { mockUsers } from '../../src/data/users';
import { Article } from '../../src/types/article';

export default function AuthorProfileScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const getArticlesByAuthor = useArticleStore((s) => s.getArticlesByAuthor);

    const author = mockUsers.find((u) => u.id === id);
    const articles = getArticlesByAuthor(id || '').filter((a) => a.status === 'published');

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title={author?.name || 'Tác giả'} showBack />
            {articles.length === 0 ? (
                <EmptyState title="Chưa có bài viết" message="Tác giả chưa đăng bài viết nào" />
            ) : (
                <FlatList
                    data={articles}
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
    container: { flex: 1 },
    listContent: { paddingBottom: Spacing['3xl'] },
});
