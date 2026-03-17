import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
    Animated,
    ActivityIndicator,
    ScrollView,
    RefreshControl,
    Platform,
    Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/hooks/useTheme';
import { useScaledFont } from '../../src/hooks/useScaledFont';
import { Icon } from '../../src/components/shared/Icon';
import { ArticleCard } from '../../src/components/shared/ArticleCard';
import { CategoryPill, SectionHeader, EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Shadows } from '../../src/constants/shadows';
import { articleApi, ArticleListResponse } from '../../src/services/articleApi';
import { categoryApi } from '../../src/services/categoryApi';
import { Article, Category } from '../../src/types/article';

// ── Skeleton shimmer placeholder ───────────────────────────────────────
function SkeletonBlock({ width, height, style }: { width: number | string; height: number; style?: any }) {
    const theme = useTheme();
    const opacity = useRef(new Animated.Value(0.35)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
                Animated.timing(opacity, { toValue: 0.35, duration: 800, useNativeDriver: true }),
            ]),
        );
        loop.start();
        return () => loop.stop();
    }, [opacity]);

    return (
        <Animated.View
            style={[
                { width: width as any, height, borderRadius: 8, backgroundColor: theme.borderLight, opacity },
                style,
            ]}
        />
    );
}

function ResultSkeleton() {
    return (
        <View style={{ paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg }}>
            <SkeletonBlock width="100%" height={180} style={{ borderRadius: 12, marginBottom: Spacing.sm }} />
            <SkeletonBlock width="40%" height={10} style={{ marginBottom: 6 }} />
            <SkeletonBlock width="90%" height={16} style={{ marginBottom: 6 }} />
            <SkeletonBlock width="70%" height={12} />
        </View>
    );
}

// ── Main component ─────────────────────────────────────────────────────
export default function SearchScreen() {
    const theme = useTheme();
    const sf = useScaledFont();
    const router = useRouter();
    const inputRef = useRef<TextInput>(null);

    // UI state
    const [query, setQuery] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [focused, setFocused] = useState(false);

    // Data
    const [results, setResults] = useState<Article[]>([]);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [trending, setTrending] = useState<Article[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);

    // Animated border
    const borderAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(borderAnim, {
            toValue: focused ? 1 : 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
    }, [focused, borderAnim]);

    const borderColor = borderAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [theme.border, theme.accent],
    });

    // Initial data
    useEffect(() => {
        loadCategories();
        loadTrending();
    }, []);

    const loadCategories = async () => {
        try {
            const res = await categoryApi.list();
            if (res.data.success) setCategories(res.data.data);
        } catch { /* silent */ }
    };

    const loadTrending = async () => {
        try {
            const res = await articleApi.list({ limit: 5, sortBy: 'viewCount', sortOrder: 'desc', status: 'published' });
            if (res.data.success) setTrending(res.data.data.articles);
        } catch { /* silent */ }
    };

    // Search
    const doSearch = useCallback(async (page = 1, isRefresh = false) => {
        if (!query.trim() && !selectedCategory) return;
        if (page === 1 && !isRefresh) setLoading(true);
        try {
            const res = await articleApi.list({
                search: query.trim() || undefined,
                category: selectedCategory || undefined,
                page,
                limit: 10,
                status: 'published',
            });
            if (res.data.success) {
                const data = res.data.data;
                setResults(page === 1 ? data.articles : [...results, ...data.articles]);
                setPagination(data.pagination);
                setSubmitted(true);
                // Save to recent
                if (query.trim()) {
                    setRecentSearches((prev) => {
                        const filtered = prev.filter((s) => s !== query.trim());
                        return [query.trim(), ...filtered].slice(0, 8);
                    });
                }
            }
        } catch { /* silent */ } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [query, selectedCategory, results]);

    const handleSubmit = () => {
        Keyboard.dismiss();
        doSearch(1);
    };

    const handleRefresh = () => {
        setRefreshing(true);
        doSearch(1, true);
    };

    const handleLoadMore = () => {
        if (pagination.page < pagination.totalPages && !loading) {
            doSearch(pagination.page + 1);
        }
    };

    const handleClear = () => {
        setQuery('');
        setResults([]);
        setSubmitted(false);
        setPagination({ page: 1, totalPages: 1, total: 0 });
    };

    const handleCategoryPress = (catId: string) => {
        setSelectedCategory((prev) => (prev === catId ? null : catId));
    };

    // After category changes, re-search if we already ran a search
    useEffect(() => {
        if (submitted || selectedCategory) {
            doSearch(1);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCategory]);

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    const handleRecentPress = (term: string) => {
        setQuery(term);
        // delay to allow state to update
        setTimeout(() => {
            doSearch(1);
        }, 100);
    };

    // ── Render helpers ──────────────────────────────────────────────────
    const renderSearchBar = () => (
        <Animated.View
            style={[
                styles.searchBarWrap,
                {
                    backgroundColor: theme.surfaceElevated,
                    borderColor: borderColor as any,
                },
                Shadows.card,
            ]}
        >
            <Icon name="search-outline" size={20} color={focused ? theme.accent : theme.muted} />
            <TextInput
                ref={inputRef}
                style={[
                    styles.searchInput,
                    { color: theme.text, fontSize: sf(FontSize.base) },
                ]}
                placeholder="Tìm kiếm bài viết..."
                placeholderTextColor={theme.muted}
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={handleSubmit}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                returnKeyType="search"
                autoCorrect={false}
            />
            {query.length > 0 && (
                <TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Icon name="close-circle" size={18} color={theme.muted} />
                </TouchableOpacity>
            )}
        </Animated.View>
    );

    const renderDiscoverContent = () => (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
        >
            {/* Recent searches */}
            {recentSearches.length > 0 && (
                <>
                    <SectionHeader title="Tìm kiếm gần đây" actionText="Xóa" onAction={() => setRecentSearches([])} />
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipsRow}
                    >
                        {recentSearches.map((term) => (
                            <TouchableOpacity
                                key={term}
                                onPress={() => handleRecentPress(term)}
                                style={[styles.recentChip, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
                            >
                                <Icon name="time-outline" size={12} color={theme.muted} style={{ marginRight: 4 }} />
                                <Text style={[styles.recentChipText, { color: theme.secondary, fontSize: sf(FontSize.xs) }]}>{term}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </>
            )}

            {/* Category pills */}
            {categories.length > 0 && (
                <>
                    <SectionHeader title="Chủ đề nổi bật" />
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipsRow}
                    >
                        {categories.map((cat) => (
                            <CategoryPill
                                key={cat.id}
                                label={cat.name}
                                active={selectedCategory === cat.id}
                                onPress={() => handleCategoryPress(cat.id)}
                            />
                        ))}
                    </ScrollView>
                </>
            )}

            {/* Trending articles */}
            {trending.length > 0 && (
                <>
                    <SectionHeader title="Xu hướng" />
                    {trending.map((article, idx) => (
                        <TouchableOpacity
                            key={article.id}
                            style={[styles.trendingRow, { borderBottomColor: theme.borderLight }]}
                            activeOpacity={0.7}
                            onPress={() => handleArticlePress(article)}
                        >
                            <Text style={[styles.trendingNumber, { color: theme.accent, fontSize: sf(FontSize['2xl']) }]}>
                                {String(idx + 1).padStart(2, '0')}
                            </Text>
                            <View style={styles.trendingContent}>
                                <Text style={[styles.trendingCategory, { color: theme.accent, fontSize: sf(FontSize.xxs) }]}>
                                    {article.category?.name ?? ''}
                                </Text>
                                <Text
                                    style={[styles.trendingTitle, { color: theme.text, fontSize: sf(FontSize.base) }]}
                                    numberOfLines={2}
                                >
                                    {article.title}
                                </Text>
                                <Text style={[styles.trendingMeta, { color: theme.muted, fontSize: sf(FontSize.xxs) }]}>
                                    {article.author?.name ?? ''}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </>
            )}
        </ScrollView>
    );

    const renderResultList = () => (
        <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={
                <View style={styles.resultsHeader}>
                    <Text style={[styles.resultsCount, { color: theme.secondary, fontSize: sf(FontSize.sm) }]}>
                        {pagination.total} kết quả
                    </Text>
                </View>
            }
            renderItem={({ item }) => (
                <ArticleCard article={item} onPress={handleArticlePress} variant="default" />
            )}
            ListEmptyComponent={
                !loading ? (
                    <EmptyState
                        icon="search-outline"
                        title="Không tìm thấy kết quả"
                        description="Thử từ khóa khác hoặc lọc theo chủ đề"
                        actionText="Xóa bộ lọc"
                        onAction={handleClear}
                    />
                ) : null
            }
            ListFooterComponent={
                loading && pagination.page > 1 ? (
                    <ActivityIndicator style={{ paddingVertical: Spacing.lg }} color={theme.accent} />
                ) : null
            }
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.accent} />
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
        />
    );

    // ── Main render ─────────────────────────────────────────────────────
    return (
        <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.text, fontSize: sf(FontSize['2xl']) }]}>
                    Khám phá
                </Text>
            </View>

            {/* Search bar */}
            <View style={styles.searchBarContainer}>
                {renderSearchBar()}
            </View>

            {/* Body */}
            {loading && !submitted ? (
                <View style={{ paddingTop: Spacing.lg }}>
                    <ResultSkeleton />
                    <ResultSkeleton />
                    <ResultSkeleton />
                </View>
            ) : submitted ? (
                renderResultList()
            ) : (
                renderDiscoverContent()
            )}
        </SafeAreaView>
    );
}

// ── Styles ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    safe: { flex: 1 },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.sm,
        paddingBottom: Spacing.xs,
    },
    headerTitle: {
        fontFamily: FontFamily.serif,
        fontWeight: FontWeight.bold,
    },

    // Search bar
    searchBarContainer: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.sm,
    },
    searchBarWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 14,
        borderWidth: 1.5,
        paddingHorizontal: Spacing.md,
        height: 48,
        gap: Spacing.sm,
    },
    searchInput: {
        flex: 1,
        fontFamily: FontFamily.sans,
        paddingVertical: 0,
    },

    // Chips
    chipsRow: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md,
        gap: Spacing.xs,
    },
    recentChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 20,
        borderWidth: 1,
        marginRight: Spacing.xs,
    },
    recentChipText: {
        fontFamily: FontFamily.sans,
    },

    // Trending
    trendingRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    trendingNumber: {
        fontFamily: FontFamily.serif,
        fontWeight: FontWeight.bold,
        width: 36,
        lineHeight: 34,
    },
    trendingContent: {
        flex: 1,
    },
    trendingCategory: {
        fontFamily: FontFamily.sans,
        fontWeight: FontWeight.semibold,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 2,
    },
    trendingTitle: {
        fontFamily: FontFamily.serif,
        fontWeight: FontWeight.bold,
        lineHeight: FontSize.base * LineHeight.tight,
        marginBottom: 4,
    },
    trendingMeta: {
        fontFamily: FontFamily.sans,
    },

    // Results
    resultsHeader: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
    },
    resultsCount: {
        fontFamily: FontFamily.sans,
        fontWeight: FontWeight.medium,
    },
});
