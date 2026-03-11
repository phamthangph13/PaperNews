import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../constants/typography';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { formatDate } from '../../utils/formatters';
import { Article } from '../../types/article';

interface ArticleCardProps {
    article: Article;
    onPress: (article: Article) => void;
    variant?: 'default' | 'featured' | 'compact';
}

export function ArticleCard({ article, onPress, variant = 'default' }: ArticleCardProps) {
    const theme = useTheme();

    if (variant === 'featured') {
        return (
            <TouchableOpacity
                onPress={() => onPress(article)}
                activeOpacity={0.7}
                style={[styles.featuredContainer, { borderBottomColor: theme.border }]}
            >
                <Text style={[styles.featuredCategory, { color: theme.accent }]}>
                    {article.category}
                </Text>
                <Text style={[styles.featuredTitle, { color: theme.text }]}>
                    {article.title}
                </Text>
                <Text style={[styles.featuredExcerpt, { color: theme.secondary }]} numberOfLines={3}>
                    {article.excerpt}
                </Text>
                <View style={styles.metaRow}>
                    <Text style={[styles.metaText, { color: theme.muted }]}>
                        {article.authorName}
                    </Text>
                    <Text style={[styles.metaDot, { color: theme.muted }]}>·</Text>
                    <Text style={[styles.metaText, { color: theme.muted }]}>
                        {formatDate(article.publishedAt)}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    }

    if (variant === 'compact') {
        return (
            <TouchableOpacity
                onPress={() => onPress(article)}
                activeOpacity={0.7}
                style={[styles.compactContainer, { borderBottomColor: theme.border }]}
            >
                <Text style={[styles.compactTitle, { color: theme.text }]} numberOfLines={2}>
                    {article.title}
                </Text>
                <View style={styles.metaRow}>
                    <Text style={[styles.compactMeta, { color: theme.muted }]}>
                        {article.authorName}
                    </Text>
                    <Text style={[styles.metaDot, { color: theme.muted }]}>·</Text>
                    <Text style={[styles.compactMeta, { color: theme.muted }]}>
                        {formatDate(article.publishedAt)}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            onPress={() => onPress(article)}
            activeOpacity={0.7}
            style={[styles.container, { borderBottomColor: theme.border }]}
        >
            <Text style={[styles.category, { color: theme.accent }]}>
                {article.category}
            </Text>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
                {article.title}
            </Text>
            <Text style={[styles.excerpt, { color: theme.secondary }]} numberOfLines={2}>
                {article.excerpt}
            </Text>
            <View style={styles.metaRow}>
                <Text style={[styles.metaText, { color: theme.muted }]}>
                    {article.authorName}
                </Text>
                <Text style={[styles.metaDot, { color: theme.muted }]}>·</Text>
                <Text style={[styles.metaText, { color: theme.muted }]}>
                    {formatDate(article.publishedAt)}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.lg,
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
        marginBottom: Spacing.sm,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metaText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
    },
    metaDot: {
        marginHorizontal: Spacing.xs,
        fontSize: FontSize.xs,
    },

    // Featured variant
    featuredContainer: {
        paddingVertical: Spacing.xl,
        paddingHorizontal: Spacing.lg,
        borderBottomWidth: 2,
    },
    featuredCategory: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        marginBottom: Spacing.sm,
    },
    featuredTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['2xl'],
        fontWeight: FontWeight.bold,
        lineHeight: FontSize['2xl'] * LineHeight.tight,
        marginBottom: Spacing.sm,
    },
    featuredExcerpt: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        lineHeight: FontSize.base * LineHeight.relaxed,
        marginBottom: Spacing.md,
    },

    // Compact variant
    compactContainer: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    compactTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
        lineHeight: FontSize.base * LineHeight.tight,
        marginBottom: Spacing.xxs,
    },
    compactMeta: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
    },
});
