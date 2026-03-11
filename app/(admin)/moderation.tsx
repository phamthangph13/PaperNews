import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { EmptyState } from '../../src/components/shared/UIComponents';
import { SolidButton, TextButton } from '../../src/components/shared/Buttons';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { formatDate } from '../../src/utils/formatters';
import { Article } from '../../src/types/article';

export default function AdminModerationScreen() {
    const theme = useTheme();
    const getPendingArticles = useArticleStore((s) => s.getPendingArticles);
    const updateArticleStatus = useArticleStore((s) => s.updateArticleStatus);

    const pending = getPendingArticles();

    const handleApprove = (id: string) => {
        updateArticleStatus(id, 'published');
    };

    const handleReject = (id: string) => {
        updateArticleStatus(id, 'rejected', 'Không đạt yêu cầu chất lượng');
    };

    const renderItem = ({ item }: { item: Article }) => (
        <View style={[styles.card, { borderBottomColor: theme.border }]}>
            <Text style={[styles.category, { color: theme.accent }]}>{item.category}</Text>
            <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
            <Text style={[styles.excerpt, { color: theme.secondary }]} numberOfLines={2}>
                {item.excerpt}
            </Text>
            <Text style={[styles.meta, { color: theme.muted }]}>
                {item.authorName} · {formatDate(item.publishedAt)}
            </Text>

            <View style={styles.actions}>
                <SolidButton title="Duyệt" onPress={() => handleApprove(item.id)} />
                <TextButton
                    title="Từ chối"
                    onPress={() => handleReject(item.id)}
                    color={theme.danger}
                    style={{ marginTop: Spacing.xs }}
                />
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Duyệt bài viết" showBack />

            {pending.length === 0 ? (
                <EmptyState
                    title="Không có bài chờ duyệt"
                    message="Tất cả bài viết đã được xử lý"
                />
            ) : (
                <FlatList
                    data={pending}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    listContent: { paddingBottom: Spacing['3xl'] },
    card: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.lg,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    category: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: Spacing.xs,
    },
    title: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        lineHeight: FontSize.lg * LineHeight.tight,
        marginBottom: Spacing.xs,
    },
    excerpt: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        lineHeight: FontSize.sm * LineHeight.relaxed,
        marginBottom: Spacing.xs,
    },
    meta: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        marginBottom: Spacing.md,
    },
    actions: {
        marginTop: Spacing.xs,
    },
});
