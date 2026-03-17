import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Animated, ColorValue } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../hooks/useTheme';
import { Icon } from './Icon';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';
import { Shadows } from '../../constants/shadows';
import { Gradients } from '../../constants/gradients';
import { Anim } from '../../constants/animations';
import { formatDate, formatNumber } from '../../utils/formatters';
import { Article } from '../../types/article';
import { getMediaUrl } from '../../services/api';

interface ArticleCardProps {
    article: Article;
    onPress: (article: Article) => void;
    variant?: 'featured' | 'default' | 'compact' | 'grid';
}

export function ArticleCard({ article, onPress, variant = 'default' }: ArticleCardProps) {
    const theme = useTheme();
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: variant === 'featured' ? Anim.pressScaleSubtle : Anim.pressScale,
            useNativeDriver: true,
            ...Anim.spring,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            ...Anim.spring,
        }).start();
    };

    if (variant === 'featured') {
        return (
            <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
                <TouchableOpacity
                    activeOpacity={0.95}
                    onPress={() => onPress(article)}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    style={[styles.featuredCard, { backgroundColor: theme.card }, Shadows.elevated]}
                >
                    <Image
                        source={{ uri: getMediaUrl(article.coverImage) || 'https://picsum.photos/seed/default/800/500' }}
                        style={styles.featuredImage}
                    />
                    <LinearGradient
                        colors={[...Gradients.cardOverlay] as [ColorValue, ColorValue, ...ColorValue[]]}
                        style={styles.featuredOverlay}
                    >
                        <View style={styles.featuredBadge}>
                            <Text style={styles.featuredBadgeText}>{article.category?.name ?? ''}</Text>
                        </View>
                        <Text style={styles.featuredTitle} numberOfLines={3}>
                            {article.title}
                        </Text>
                        <View style={styles.featuredMeta}>
                            <Text style={styles.featuredMetaText}>{article.author?.name ?? ''}</Text>
                            <View style={styles.metaDotWhite} />
                            <Icon name="time-outline" size={12} color="rgba(255,255,255,0.7)" />
                            <Text style={styles.featuredMetaText}> {article.publishedAt ? formatDate(article.publishedAt) : ''}</Text>
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        );
    }

    if (variant === 'compact') {
        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => onPress(article)}
                style={[styles.compactCard, { borderBottomColor: theme.borderLight }]}
            >
                {article.coverImage ? (
                    <Image source={{ uri: getMediaUrl(article.coverImage) }} style={styles.compactImage} />
                ) : null}
                <View style={styles.compactContent}>
                    <Text style={[styles.compactTitle, { color: theme.text }]} numberOfLines={2}>
                        {article.title}
                    </Text>
                    <Text style={[styles.compactMeta, { color: theme.muted }]}>
                        {article.publishedAt ? formatDate(article.publishedAt) : ''}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    }

    if (variant === 'grid') {
        return (
            <Animated.View style={[{ transform: [{ scale: scaleAnim }], flex: 1 }]}>
                <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => onPress(article)}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    style={[styles.gridCard, { backgroundColor: theme.card }, Shadows.card]}
                >
                    {article.coverImage ? (
                        <Image source={{ uri: getMediaUrl(article.coverImage) }} style={styles.gridImage} />
                    ) : (
                        <View style={[styles.gridImage, { backgroundColor: theme.borderLight }]} />
                    )}
                    <View style={styles.gridContent}>
                        <Text style={[styles.gridCategory, { color: theme.accent }]}>
                            {article.category?.name ?? ''}
                        </Text>
                        <Text style={[styles.gridTitle, { color: theme.text }]} numberOfLines={2}>
                            {article.title}
                        </Text>
                        <Text style={[styles.gridMeta, { color: theme.muted }]} numberOfLines={1}>
                            {article.author?.name ?? ''}
                        </Text>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    }

    // Default variant
    return (
        <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onPress(article)}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={[styles.defaultCard, { backgroundColor: theme.card }, Shadows.card]}
            >
                {article.coverImage ? (
                    <Image source={{ uri: getMediaUrl(article.coverImage) }} style={styles.defaultImage} />
                ) : null}
                <View style={styles.defaultContent}>
                    <Text style={[styles.defaultCategory, { color: theme.accent }]}>
                        {article.category?.name ?? ''}
                    </Text>
                    <Text style={[styles.defaultTitle, { color: theme.text }]} numberOfLines={2}>
                        {article.title}
                    </Text>
                    <Text style={[styles.defaultExcerpt, { color: theme.secondary }]} numberOfLines={2}>
                        {article.excerpt}
                    </Text>
                    <View style={styles.defaultMeta}>
                        <Text style={[styles.defaultMetaText, { color: theme.muted }]}>
                            {article.author?.name ?? ''}
                        </Text>
                        <View style={[styles.metaDot, { backgroundColor: theme.muted }]} />
                        <Icon name="eye-outline" size={12} color={theme.muted} />
                        <Text style={[styles.defaultMetaText, { color: theme.muted }]}>
                            {' '}{formatNumber(article.viewCount)}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    // === Featured Variant ===
    featuredCard: {
        borderRadius: 16,
        overflow: 'hidden',
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
        height: 280,
    },
    featuredImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    featuredOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        padding: Spacing.lg,
    },
    featuredBadge: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(99, 102, 241, 0.9)',
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xxs,
        borderRadius: 6,
        marginBottom: Spacing.sm,
    },
    featuredBadgeText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
        fontWeight: FontWeight.semibold,
        color: '#FFFFFF',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
    },
    featuredTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['2xl'],
        fontWeight: FontWeight.bold,
        color: '#FFFFFF',
        lineHeight: FontSize['2xl'] * LineHeight.tight,
        marginBottom: Spacing.xs,
    },
    featuredMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    featuredMetaText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
        color: 'rgba(255, 255, 255, 0.7)',
    },
    metaDotWhite: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
        marginHorizontal: Spacing.xs,
    },

    // === Default Variant ===
    defaultCard: {
        borderRadius: 12,
        overflow: 'hidden',
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    defaultImage: {
        width: '100%',
        height: 180,
    },
    defaultContent: {
        padding: Spacing.md,
    },
    defaultCategory: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
        fontWeight: FontWeight.semibold,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: Spacing.xs,
    },
    defaultTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        lineHeight: FontSize.lg * LineHeight.tight,
        marginBottom: Spacing.xs,
    },
    defaultExcerpt: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        lineHeight: FontSize.sm * LineHeight.normal,
        marginBottom: Spacing.sm,
    },
    defaultMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    defaultMetaText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
    },
    metaDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        marginHorizontal: Spacing.xs,
    },

    // === Compact Variant ===
    compactCard: {
        flexDirection: 'row',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    compactImage: {
        width: 64,
        height: 64,
        borderRadius: 8,
        marginRight: Spacing.md,
    },
    compactContent: {
        flex: 1,
        justifyContent: 'center',
    },
    compactTitle: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
        lineHeight: FontSize.sm * LineHeight.tight,
        marginBottom: Spacing.xxs,
    },
    compactMeta: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
    },

    // === Grid Variant ===
    gridCard: {
        flex: 1,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: Spacing.md,
    },
    gridImage: {
        width: '100%',
        height: 110,
    },
    gridContent: {
        padding: Spacing.sm,
    },
    gridCategory: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
        fontWeight: FontWeight.semibold,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: Spacing.xxs,
    },
    gridTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.bold,
        lineHeight: FontSize.sm * LineHeight.tight,
        marginBottom: Spacing.xxs,
    },
    gridMeta: {
        fontFamily: FontFamily.sans,
        fontSize: 10,
    },
});
