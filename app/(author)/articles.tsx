import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useAuthStore } from '../../src/store/authStore';
import { useArticleStore } from '../../src/store/articleStore';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { Badge, EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { formatDate } from '../../src/utils/formatters';
import { ArticleStatus } from '../../src/types/article';

type FilterTab = 'all' | ArticleStatus;

export default function AuthorArticlesScreen() {
    const theme = useTheme();
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const getArticlesByAuthor = useArticleStore((s) => s.getArticlesByAuthor);
    const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

    const myArticles = getArticlesByAuthor(user?.id || '');
    const filtered = activeFilter === 'all'
        ? myArticles
        : myArticles.filter((a) => a.status === activeFilter);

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

            {filtered.length === 0 ? (
                <EmptyState title="Không có bài viết" message="Không có bài viết nào trong mục này" />
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => item.id}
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
                                    <Badge status={item.status} style={{ marginLeft: Spacing.xs }} />
                                </View>
                            </View>

                            <TouchableOpacity
                                onPress={() => router.push(`/(author)/edit/${item.id}`)}
                                style={styles.editButton}
                            >
                                <Text style={[styles.editText, { color: theme.accent }]}>Sửa</Text>
                            </TouchableOpacity>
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
    editButton: {
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.sm,
    },
    editText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
    },
    listContent: { paddingBottom: Spacing['3xl'] },
});
