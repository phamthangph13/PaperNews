import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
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
    Keyboard,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/hooks/useTheme';
import { useScaledFont } from '../../src/hooks/useScaledFont';
import { Icon } from '../../src/components/shared/Icon';
import { ArticleCard } from '../../src/components/shared/ArticleCard';
import { CategoryPill, EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Shadows } from '../../src/constants/shadows';
import { bookmarkApi } from '../../src/services/bookmarkApi';
import { Article, Category } from '../../src/types/article';

type SortOption = 'newest' | 'oldest' | 'views';
type ViewMode = 'grid' | 'list';

const SORT_LABELS: Record<SortOption, string> = {
    newest: 'Mới nhất',
    oldest: 'Cũ nhất',
    views: 'Xem nhiều',
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = Spacing.sm;
const GRID_MARGIN = Spacing.lg;
const GRID_ITEM_WIDTH = (SCREEN_WIDTH - GRID_MARGIN * 2 - GRID_GAP) / 2;

// ── Skeleton shimmer ────────────────────────────────────────────────────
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

function GridSkeleton() {
    return (
        <View style={{ width: GRID_ITEM_WIDTH }}>
            <SkeletonBlock width="100%" height={110} style={{ borderRadius: 12, marginBottom: Spacing.xs }} />
            <SkeletonBlock width="40%" height={8} style={{ marginBottom: 4 }} />
            <SkeletonBlock width="90%" height={12} style={{ marginBottom: 4 }} />
            <SkeletonBlock width="60%" height={8} />
        </View>
    );
}

function ListSkeleton() {
    return (
        <View style={{ flexDirection: 'row', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>
            <SkeletonBlock width={64} height={64} style={{ borderRadius: 8, marginRight: Spacing.md }} />
            <View style={{ flex: 1, justifyContent: 'center' }}>
                <SkeletonBlock width="90%" height={14} style={{ marginBottom: 6 }} />
                <SkeletonBlock width="50%" height={10} />
            </View>
        </View>
    );
}

// ── Main component ──────────────────────────────────────────────────────
export default function BookmarksScreen() {
    const theme = useTheme();
    const sf = useScaledFont();
    const router = useRouter();
    const inputRef = useRef<TextInput>(null);

    // Data
    const [allBookmarks, setAllBookmarks] = useState<Article[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Filters
    const [query, setQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [sortBy, setSortBy] = useState<SortOption>('newest');
    const [showSortMenu, setShowSortMenu] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    // Animated search border
    const [focused, setFocused] = useState(false);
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

    // ── Data loading ────────────────────────────────────────────────────
    const loadBookmarks = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true);
        try {
            const res = await bookmarkApi.list();
            if (res.data.success) {
                setAllBookmarks(res.data.data.articles ?? []);
            }
        } catch { /* silent */ } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { loadBookmarks(); }, [loadBookmarks]);

    // ── Derived data ────────────────────────────────────────────────────
    const categories = useMemo(() => {
        const catMap = new Map<string, Category>();
        allBookmarks.forEach((a) => {
            if (a.category?.id) catMap.set(a.category.id, a.category);
        });
        return Array.from(catMap.values());
    }, [allBookmarks]);

    const filteredArticles = useMemo(() => {
        let list = [...allBookmarks];

        // Search filter
        if (query.trim()) {
            const q = query.trim().toLowerCase();
            list = list.filter(
                (a) =>
                    a.title.toLowerCase().includes(q) ||
                    a.excerpt?.toLowerCase().includes(q) ||
                    a.author?.name?.toLowerCase().includes(q),
            );
        }

        // Category filter
        if (selectedCategory) {
            list = list.filter((a) => a.category?.id === selectedCategory);
        }

        // Sort
        switch (sortBy) {
            case 'newest':
                list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
                break;
            case 'oldest':
                list.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
                break;
            case 'views':
                list.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
                break;
        }

        return list;
    }, [allBookmarks, query, selectedCategory, sortBy]);

    // ── Handlers ────────────────────────────────────────────────────────
    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    const handleRefresh = () => {
        setRefreshing(true);
        loadBookmarks(true);
    };

    const handleClearSearch = () => {
        setQuery('');
        Keyboard.dismiss();
    };

    const handleCategoryPress = (catId: string) => {
        setSelectedCategory((prev) => (prev === catId ? null : catId));
    };

    const handleSortPress = (option: SortOption) => {
        setSortBy(option);
        setShowSortMenu(false);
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
                style={[styles.searchInput, { color: theme.text, fontSize: sf(FontSize.base) }]}
                placeholder="Tìm trong bài đã lưu..."
                placeholderTextColor={theme.muted}
                value={query}
                onChangeText={setQuery}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                returnKeyType="search"
                onSubmitEditing={() => Keyboard.dismiss()}
                autoCorrect={false}
            />
            {query.length > 0 && (
                <TouchableOpacity onPress={handleClearSearch} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Icon name="close-circle" size={18} color={theme.muted} />
                </TouchableOpacity>
            )}
        </Animated.View>
    );

    const renderToolbar = () => (
        <View style={styles.toolbar}>
            {/* Result count */}
            <Text style={[styles.resultCount, { color: theme.secondary, fontSize: sf(FontSize.sm) }]}>
                {filteredArticles.length === allBookmarks.length
                    ? `${allBookmarks.length} bài viết`
                    : `${filteredArticles.length} / ${allBookmarks.length} bài viết`}
            </Text>

            <View style={styles.toolbarRight}>
                {/* Sort button */}
                <TouchableOpacity
                    style={[styles.toolBtn, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
                    onPress={() => setShowSortMenu(!showSortMenu)}
                    activeOpacity={0.7}
                >
                    <Icon name="swap-vertical-outline" size={16} color={theme.secondary} />
                    <Text style={[styles.toolBtnText, { color: theme.secondary, fontSize: sf(FontSize.xs) }]}>
                        {SORT_LABELS[sortBy]}
                    </Text>
                </TouchableOpacity>

                {/* View toggle */}
                <View style={[styles.viewToggle, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
                    <TouchableOpacity
                        style={[styles.viewToggleBtn, viewMode === 'grid' && { backgroundColor: theme.accentLight }]}
                        onPress={() => setViewMode('grid')}
                        activeOpacity={0.7}
                    >
                        <Icon name="grid-outline" size={16} color={viewMode === 'grid' ? theme.accent : theme.muted} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.viewToggleBtn, viewMode === 'list' && { backgroundColor: theme.accentLight }]}
                        onPress={() => setViewMode('list')}
                        activeOpacity={0.7}
                    >
                        <Icon name="list-outline" size={16} color={viewMode === 'list' ? theme.accent : theme.muted} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    const renderSortMenu = () => {
        if (!showSortMenu) return null;
        return (
            <View style={[styles.sortMenu, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }, Shadows.elevated]}>
                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                    <TouchableOpacity
                        key={option}
                        style={[styles.sortMenuItem, sortBy === option && { backgroundColor: theme.accentLight }]}
                        onPress={() => handleSortPress(option)}
                        activeOpacity={0.7}
                    >
                        <Text
                            style={[
                                styles.sortMenuText,
                                { color: sortBy === option ? theme.accent : theme.text, fontSize: sf(FontSize.sm) },
                            ]}
                        >
                            {SORT_LABELS[option]}
                        </Text>
                        {sortBy === option && <Icon name="checkmark" size={16} color={theme.accent} />}
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    const renderSkeletons = () => {
        if (viewMode === 'grid') {
            return (
                <View style={styles.skeletonGrid}>
                    <View style={styles.skeletonGridRow}>
                        <GridSkeleton /><View style={{ width: GRID_GAP }} /><GridSkeleton />
                    </View>
                    <View style={[styles.skeletonGridRow, { marginTop: Spacing.md }]}>
                        <GridSkeleton /><View style={{ width: GRID_GAP }} /><GridSkeleton />
                    </View>
                </View>
            );
        }
        return (
            <>
                <ListSkeleton /><ListSkeleton /><ListSkeleton /><ListSkeleton /><ListSkeleton />
            </>
        );
    };

    const renderGridItem = ({ item, index }: { item: Article; index: number }) => (
        <View style={{ width: GRID_ITEM_WIDTH, marginLeft: index % 2 === 0 ? 0 : GRID_GAP }}>
            <ArticleCard article={item} onPress={handleArticlePress} variant="grid" />
        </View>
    );

    const renderListItem = ({ item }: { item: Article }) => (
        <ArticleCard article={item} onPress={handleArticlePress} variant="compact" />
    );

    const renderHeader = () => (
        <>
            {/* Category pills */}
            {categories.length > 0 && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipsRow}
                    keyboardShouldPersistTaps="handled"
                >
                    <CategoryPill
                        label="Tất cả"
                        active={selectedCategory === null}
                        onPress={() => setSelectedCategory(null)}
                    />
                    {categories.map((cat) => (
                        <CategoryPill
                            key={cat.id}
                            label={cat.name}
                            active={selectedCategory === cat.id}
                            onPress={() => handleCategoryPress(cat.id)}
                        />
                    ))}
                </ScrollView>
            )}

            {/* Toolbar */}
            {renderToolbar()}
            {renderSortMenu()}
        </>
    );

    const renderEmpty = () => {
        if (loading) return null;
        if (allBookmarks.length === 0) {
            return (
                <EmptyState
                    icon="bookmark-outline"
                    title="Chưa có bài viết nào"
                    description="Lưu lại những bài viết bạn yêu thích để đọc lại sau"
                    actionText="Khám phá"
                    onAction={() => router.push('/(tabs)/search')}
                />
            );
        }
        return (
            <EmptyState
                icon="search-outline"
                title="Không tìm thấy kết quả"
                description="Thử từ khóa khác hoặc bỏ bộ lọc"
                actionText="Xóa bộ lọc"
                onAction={() => {
                    setQuery('');
                    setSelectedCategory(null);
                }}
            />
        );
    };

    // ── Main render ─────────────────────────────────────────────────────
    return (
        <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.text, fontSize: sf(FontSize['2xl']) }]}>
                    Đã lưu
                </Text>
                <Icon name="bookmark" size={22} color={theme.accent} />
            </View>

            {/* Search bar */}
            <View style={styles.searchBarContainer}>
                {renderSearchBar()}
            </View>

            {/* Body */}
            {loading && allBookmarks.length === 0 ? (
                <View style={{ paddingTop: Spacing.md }}>
                    {renderHeader()}
                    {renderSkeletons()}
                </View>
            ) : (
                <FlatList
                    key={viewMode}
                    data={filteredArticles}
                    keyExtractor={(item) => item.id}
                    numColumns={viewMode === 'grid' ? 2 : 1}
                    ListHeaderComponent={renderHeader}
                    renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
                    ListEmptyComponent={renderEmpty}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.accent} />
                    }
                    contentContainerStyle={[
                        { paddingBottom: 100 },
                        viewMode === 'grid' && { paddingHorizontal: GRID_MARGIN },
                    ]}
                    columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

// ── Styles ───────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    safe: { flex: 1 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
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
        paddingBottom: Spacing.sm,
        gap: Spacing.xs,
    },

    // Toolbar
    toolbar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.xs,
    },
    toolbarRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    resultCount: {
        fontFamily: FontFamily.sans,
        fontWeight: FontWeight.medium,
    },
    toolBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        gap: 4,
    },
    toolBtnText: {
        fontFamily: FontFamily.sansMedium,
        fontWeight: FontWeight.medium,
    },

    // View toggle
    viewToggle: {
        flexDirection: 'row',
        borderRadius: 8,
        borderWidth: 1,
        overflow: 'hidden',
    },
    viewToggleBtn: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 6,
    },

    // Sort menu
    sortMenu: {
        position: 'absolute',
        right: Spacing.lg,
        top: 0,
        zIndex: 100,
        borderRadius: 12,
        borderWidth: 1,
        paddingVertical: Spacing.xxs,
        minWidth: 150,
    },
    sortMenuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    sortMenuText: {
        fontFamily: FontFamily.sans,
    },

    // Grid
    gridRow: {
        justifyContent: 'flex-start',
    },

    // Skeletons
    skeletonGrid: {
        paddingHorizontal: GRID_MARGIN,
    },
    skeletonGridRow: {
        flexDirection: 'row',
    },
});
