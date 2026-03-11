import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { Avatar, Divider } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { formatDate, formatNumber } from '../../src/utils/formatters';

export default function ArticleDetailScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const getArticleById = useArticleStore((s) => s.getArticleById);
    const isBookmarked = useArticleStore((s) => s.isBookmarked);
    const toggleBookmark = useArticleStore((s) => s.toggleBookmark);

    const article = getArticleById(id || '');

    if (!article) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="" showBack />
                <View style={styles.notFound}>
                    <Text style={[styles.notFoundText, { color: theme.text }]}>
                        Không tìm thấy bài viết
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    const bookmarked = isBookmarked(article.id);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader
                title=""
                showBack
                rightText={bookmarked ? 'Đã lưu' : 'Lưu bài'}
                onRightPress={() => toggleBookmark(article.id)}
            />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Category */}
                <Text style={[styles.category, { color: theme.accent }]}>
                    {article.category}
                </Text>

                {/* Title */}
                <Text style={[styles.title, { color: theme.text }]}>
                    {article.title}
                </Text>

                {/* Meta */}
                <View style={styles.metaRow}>
                    <Text style={[styles.metaText, { color: theme.muted }]}>
                        {article.authorName}
                    </Text>
                    <Text style={[styles.metaDot, { color: theme.muted }]}>·</Text>
                    <Text style={[styles.metaText, { color: theme.muted }]}>
                        {formatDate(article.publishedAt)}
                    </Text>
                    <Text style={[styles.metaDot, { color: theme.muted }]}>·</Text>
                    <Text style={[styles.metaText, { color: theme.muted }]}>
                        {formatNumber(article.viewCount)} lượt xem
                    </Text>
                </View>

                <Divider style={{ marginVertical: Spacing.lg }} />

                {/* Content */}
                <Text style={[styles.content, { color: theme.text }]}>
                    {article.content}
                </Text>

                {/* Tags */}
                {article.tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                        <Divider style={{ marginBottom: Spacing.md }} />
                        <View style={styles.tagsRow}>
                            {article.tags.map((tag) => (
                                <View key={tag} style={[styles.tag, { borderColor: theme.border }]}>
                                    <Text style={[styles.tagText, { color: theme.secondary }]}>{tag}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Author info */}
                <Divider style={{ marginTop: Spacing.lg }} />
                <TouchableOpacity
                    style={styles.authorSection}
                    onPress={() => router.push(`/author-profile/${article.authorId}`)}
                >
                    <Avatar initial={article.authorName.charAt(0)} size={48} />
                    <View style={styles.authorInfo}>
                        <Text style={[styles.authorName, { color: theme.text }]}>
                            {article.authorName}
                        </Text>
                        <Text style={[styles.authorLink, { color: theme.accent }]}>
                            Xem tất cả bài viết →
                        </Text>
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing['3xl'],
    },
    notFound: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notFoundText: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
    },
    category: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        marginTop: Spacing.lg,
        marginBottom: Spacing.sm,
    },
    title: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['3xl'],
        fontWeight: FontWeight.bold,
        lineHeight: FontSize['3xl'] * LineHeight.tight,
        marginBottom: Spacing.md,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    metaText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
    },
    metaDot: {
        marginHorizontal: Spacing.xs,
        fontSize: FontSize.xs,
    },
    content: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        lineHeight: FontSize.base * LineHeight.relaxed,
    },
    tagsContainer: {
        marginTop: Spacing.lg,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.xs,
    },
    tag: {
        borderWidth: 1,
        borderRadius: 4,
        paddingVertical: Spacing.xxs,
        paddingHorizontal: Spacing.sm,
    },
    tagText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
    },
    authorSection: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.lg,
    },
    authorInfo: {
        marginLeft: Spacing.md,
    },
    authorName: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
    },
    authorLink: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        marginTop: Spacing.xxs,
    },
});
