import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
    Dimensions,
    Animated,
    NativeSyntheticEvent,
    NativeScrollEvent,
    ColorValue,
    Modal,
    Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { useAuthStore } from '../../src/store/authStore';
import { CategoryPill } from '../../src/components/shared/UIComponents';
import { Icon } from '../../src/components/shared/Icon';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Shadows } from '../../src/constants/shadows';
import { Gradients } from '../../src/constants/gradients';

import { categoryApi } from '../../src/services/categoryApi';
import { notificationApi, Notification } from '../../src/services/notificationApi';
import { Category } from '../../src/types/article';
import { formatDate, formatNumber } from '../../src/utils/formatters';
import { Article } from '../../src/types/article';
import { getMediaUrl } from '../../src/services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_ITEM_WIDTH = SCREEN_WIDTH - 40;
const CAROUSEL_ITEM_SPACING = 12;
const GRID_GAP = 10;
const GRID_PADDING = 20;
const SMALL_CARD_WIDTH = (SCREEN_WIDTH - GRID_PADDING * 2 - GRID_GAP) / 2;

export default function HomeScreen() {
    const theme = useTheme();
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const articles = useArticleStore((s) => s.articles);
    const fetchArticles = useArticleStore((s) => s.fetchArticles);

    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifDropdown, setShowNotifDropdown] = useState(false);
    const [notifList, setNotifList] = useState<Notification[]>([]);
    const [notifLoading, setNotifLoading] = useState(false);

    useEffect(() => {
        fetchArticles({ status: 'published' });
        categoryApi.list().then((res) => setCategories(res.data.data)).catch(() => {});
        if (user) {
            notificationApi.unreadCount().then((res) => setUnreadCount(res.data.data.count)).catch(() => {});
        }
    }, []);

    // ─── Notification dropdown helpers ───
    const notifTypeConfig: Record<string, { icon: string; color: string }> = {
        like: { icon: 'heart', color: '#EF4444' },
        comment: { icon: 'chatbubble', color: '#3B82F6' },
        follow: { icon: 'person-add', color: '#8B5CF6' },
        article_approved: { icon: 'checkmark-circle', color: '#22C55E' },
        article_rejected: { icon: 'close-circle', color: '#EF4444' },
        new_article: { icon: 'newspaper', color: '#F59E0B' },
        comment_reply: { icon: 'chatbubbles', color: '#06B6D4' },
        author_approved: { icon: 'ribbon', color: '#22C55E' },
        author_rejected: { icon: 'ribbon', color: '#EF4444' },
        system: { icon: 'information-circle', color: '#6B7280' },
    };

    const notifTimeAgo = (dateStr: string): string => {
        const diff = Date.now() - new Date(dateStr).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Vừa xong';
        if (mins < 60) return `${mins}p`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h`;
        const days = Math.floor(hours / 24);
        return `${days}d`;
    };

    const openNotifDropdown = async () => {
        setShowNotifDropdown(true);
        setNotifLoading(true);
        try {
            const res = await notificationApi.list({ page: 1, limit: 5 });
            setNotifList(res.data.data.notifications);
            setUnreadCount(res.data.data.unreadCount);
        } catch { /* ignore */ }
        finally { setNotifLoading(false); }
    };

    const handleNotifPress = async (item: Notification) => {
        if (!item.isRead) {
            try {
                await notificationApi.markRead(item.id);
                setUnreadCount((c) => Math.max(0, c - 1));
            } catch { /* ignore */ }
        }
        setShowNotifDropdown(false);
        if (item.relatedArticle?.id) {
            router.push(`/article/${item.relatedArticle.id}`);
        } else if (item.relatedUser?.id) {
            router.push(`/author-profile/${item.relatedUser.id}`);
        }
    };

    const handleMarkAllReadDropdown = async () => {
        try {
            await notificationApi.markAllRead();
            setNotifList((prev) => prev.map((n) => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch { /* ignore */ }
    };

    const published = articles.filter((a) => a.status === 'published');
    const featured = published.filter((a) => a.isFeatured);

    const filteredArticles = selectedCategory
        ? published.filter((a) => a.category.slug === selectedCategory)
        : published;

    // Separate articles: featured for carousel, rest for grid
    const nonFeatured = filteredArticles.filter((a) => !a.isFeatured);

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    const today = new Date().toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    // Carousel auto-scroll
    const carouselRef = useRef<FlatList>(null);
    const scrollX = useRef(new Animated.Value(0)).current;
    const [activeSlide, setActiveSlide] = useState(0);
    const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const startAutoPlay = useCallback(() => {
        if (featured.length <= 1) return;
        autoPlayRef.current = setInterval(() => {
            setActiveSlide((prev) => {
                const next = (prev + 1) % featured.length;
                carouselRef.current?.scrollToOffset({
                    offset: next * (CAROUSEL_ITEM_WIDTH + CAROUSEL_ITEM_SPACING),
                    animated: true,
                });
                return next;
            });
        }, 4000);
    }, [featured.length]);

    useEffect(() => {
        startAutoPlay();
        return () => {
            if (autoPlayRef.current) clearInterval(autoPlayRef.current);
        };
    }, [startAutoPlay]);

    const onCarouselScroll = Animated.event(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        { useNativeDriver: false },
    );

    const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const idx = Math.round(e.nativeEvent.contentOffset.x / (CAROUSEL_ITEM_WIDTH + CAROUSEL_ITEM_SPACING));
        setActiveSlide(idx);
    };

    const onScrollBeginDrag = () => {
        if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };

    const onScrollEndDrag = () => {
        startAutoPlay();
    };

    // ─── Render helpers ───

    const renderCarouselItem = ({ item, index }: { item: Article; index: number }) => {
        const inputRange = [
            (index - 1) * (CAROUSEL_ITEM_WIDTH + CAROUSEL_ITEM_SPACING),
            index * (CAROUSEL_ITEM_WIDTH + CAROUSEL_ITEM_SPACING),
            (index + 1) * (CAROUSEL_ITEM_WIDTH + CAROUSEL_ITEM_SPACING),
        ];
        const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.92, 1, 0.92],
            extrapolate: 'clamp',
        });
        const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.6, 1, 0.6],
            extrapolate: 'clamp',
        });

        return (
            <Animated.View style={[{ transform: [{ scale }], opacity }]}>
                <TouchableOpacity
                    activeOpacity={0.95}
                    onPress={() => handleArticlePress(item)}
                    style={[styles.carouselCard, Shadows.elevated]}
                >
                    <Image
                        source={{ uri: item.coverImage || `https://picsum.photos/seed/${item.id}/800/500` }}
                        style={styles.carouselImage}
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.85)'] as [ColorValue, ColorValue, ...ColorValue[]]}
                        style={styles.carouselOverlay}
                    >
                        <View style={styles.carouselBadge}>
                            <Text style={styles.carouselBadgeText}>{item.category.name}</Text>
                        </View>
                        <Text style={styles.carouselTitle} numberOfLines={2}>
                            {item.title}
                        </Text>
                        <View style={styles.carouselMeta}>
                            <Text style={styles.carouselMetaText}>{item.author.name}</Text>
                            <View style={styles.dotWhite} />
                            <Icon name="time-outline" size={11} color="rgba(255,255,255,0.65)" />
                            <Text style={styles.carouselMetaText}> {formatDate(item.publishedAt)}</Text>
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    // Asymmetric grid row: 1 tall card left + 2 stacked cards right (or reversed)
    const renderAsymmetricRow = (articles: Article[], rowIndex: number) => {
        if (articles.length === 0) return null;

        const isReversed = rowIndex % 2 === 1;

        // Large card
        const largeArticle = articles[0];
        const smallArticles = articles.slice(1, 3);

        const renderLargeCard = () => (
            <TouchableOpacity
                key={largeArticle.id}
                activeOpacity={0.9}
                onPress={() => handleArticlePress(largeArticle)}
                style={[styles.gridLargeCard, { backgroundColor: theme.card }, Shadows.card]}
            >
                <Image
                    source={{ uri: largeArticle.coverImage || `https://picsum.photos/seed/${largeArticle.id}/400/500` }}
                    style={styles.gridLargeImage}
                />
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)'] as [ColorValue, ColorValue, ...ColorValue[]]}
                    style={styles.gridLargeOverlay}
                >
                    <View style={[styles.gridCategoryDot, { backgroundColor: theme.accent }]}>
                        <Text style={styles.gridCategoryDotText}>{largeArticle.category.name.charAt(0)}</Text>
                    </View>
                    <Text style={styles.gridLargeTitle} numberOfLines={3}>
                        {largeArticle.title}
                    </Text>
                    <Text style={styles.gridLargeAuthor}>{largeArticle.author.name}</Text>
                </LinearGradient>
            </TouchableOpacity>
        );

        const renderSmallCards = () => (
            <View style={styles.gridSmallColumn}>
                {smallArticles.map((article, i) => (
                    <TouchableOpacity
                        key={article.id}
                        activeOpacity={0.9}
                        onPress={() => handleArticlePress(article)}
                        style={[
                            styles.gridSmallCard,
                            { backgroundColor: theme.card },
                            Shadows.sm,
                            i === 0 ? { marginBottom: GRID_GAP } : {},
                        ]}
                    >
                        <Image
                            source={{ uri: getMediaUrl(article.coverImage) || `https://picsum.photos/seed/${article.id}/400/300` }}
                            style={styles.gridSmallImage}
                        />
                        <View style={styles.gridSmallContent}>
                            <Text style={[styles.gridSmallCategory, { color: theme.accent }]}>
                                {article.category.name}
                            </Text>
                            <Text
                                style={[styles.gridSmallTitle, { color: theme.text }]}
                                numberOfLines={2}
                            >
                                {article.title}
                            </Text>
                            <View style={styles.gridSmallMeta}>
                                <Icon name="eye-outline" size={10} color={theme.muted} />
                                <Text style={[styles.gridSmallMetaText, { color: theme.muted }]}>
                                    {' '}{formatNumber(article.viewCount)}
                                </Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}
            </View>
        );

        return (
            <View key={`row-${rowIndex}`} style={styles.gridRow}>
                {isReversed ? (
                    <>
                        {smallArticles.length > 0 && renderSmallCards()}
                        {renderLargeCard()}
                    </>
                ) : (
                    <>
                        {renderLargeCard()}
                        {smallArticles.length > 0 && renderSmallCards()}
                    </>
                )}
            </View>
        );
    };

    // Trending compact card with number
    const renderTrendingItem = (article: Article, index: number) => (
        <TouchableOpacity
            key={article.id}
            activeOpacity={0.8}
            onPress={() => handleArticlePress(article)}
            style={[styles.trendingCard, { backgroundColor: theme.card, borderColor: theme.borderLight }, Shadows.sm]}
        >
            <View style={[styles.trendingNumber, { backgroundColor: index < 3 ? theme.accent : theme.borderLight }]}>
                <Text style={[styles.trendingNumberText, { color: index < 3 ? '#FFF' : theme.secondary }]}>
                    {(index + 1).toString().padStart(2, '0')}
                </Text>
            </View>
            <View style={styles.trendingContent}>
                <Text style={[styles.trendingCategory, { color: theme.accent }]}>{article.category.name}</Text>
                <Text style={[styles.trendingTitle, { color: theme.text }]} numberOfLines={2}>
                    {article.title}
                </Text>
                <Text style={[styles.trendingMeta, { color: theme.muted }]}>
                    {formatDate(article.publishedAt)} · {formatNumber(article.viewCount)} lượt xem
                </Text>
            </View>
            <Image
                source={{ uri: getMediaUrl(article.coverImage) || `https://picsum.photos/seed/${article.id}/200/200` }}
                style={styles.trendingImage}
            />
        </TouchableOpacity>
    );

    // Split non-featured into grid rows of 3
    const gridRows: Article[][] = [];
    for (let i = 0; i < Math.min(nonFeatured.length, 6); i += 3) {
        gridRows.push(nonFeatured.slice(i, i + 3));
    }

    // Trending = top viewed articles
    const trending = [...published].sort((a, b) => b.viewCount - a.viewCount).slice(0, 4);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* ─── Masthead ─── */}
                <View style={styles.masthead}>
                    <View style={styles.mastheadLeft}>
                        <Text style={[styles.brandName, { color: theme.text }]}>Paper</Text>
                        <Text style={[styles.brandAccent, { color: theme.accent }]}>News</Text>
                    </View>
                    <View style={styles.mastheadRight}>
                        {user && (
                            <TouchableOpacity
                                style={[styles.searchBtn, { backgroundColor: theme.surfaceElevated }]}
                                onPress={openNotifDropdown}
                            >
                                <Icon name="notifications-outline" size={18} color={theme.muted} />
                                {unreadCount > 0 && (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            style={[styles.searchBtn, { backgroundColor: theme.surfaceElevated }]}
                            onPress={() => router.push('/(tabs)/search')}
                        >
                            <Icon name="search-outline" size={18} color={theme.muted} />
                        </TouchableOpacity>
                    </View>
                </View>

                <Text style={[styles.dateText, { color: theme.muted }]}>{today}</Text>

                {/* ─── Notification Dropdown Modal ─── */}
                <Modal
                    visible={showNotifDropdown}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowNotifDropdown(false)}
                >
                    <Pressable style={styles.dropdownOverlay} onPress={() => setShowNotifDropdown(false)}>
                        <Pressable
                            style={[styles.dropdownPanel, { backgroundColor: theme.card, borderColor: theme.borderLight }]}
                            onPress={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <View style={styles.dropdownHeader}>
                                <Text style={[styles.dropdownTitle, { color: theme.text }]}>Thông báo</Text>
                                {unreadCount > 0 && (
                                    <TouchableOpacity onPress={handleMarkAllReadDropdown}>
                                        <Text style={[styles.dropdownMarkAll, { color: theme.accent }]}>Đọc tất cả</Text>
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* List */}
                            {notifLoading ? (
                                <View style={styles.dropdownLoading}>
                                    <Text style={{ color: theme.muted, fontSize: FontSize.sm }}>Đang tải…</Text>
                                </View>
                            ) : notifList.length === 0 ? (
                                <View style={styles.dropdownLoading}>
                                    <Icon name="notifications-off-outline" size={28} color={theme.muted} />
                                    <Text style={{ color: theme.muted, fontSize: FontSize.sm, marginTop: 8 }}>Không có thông báo</Text>
                                </View>
                            ) : (
                                notifList.map((item) => {
                                    const cfg = notifTypeConfig[item.type] || notifTypeConfig.system;
                                    return (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={[
                                                styles.dropdownItem,
                                                { borderBottomColor: theme.borderLight },
                                                !item.isRead && { backgroundColor: theme.accentLight + '20' },
                                            ]}
                                            onPress={() => handleNotifPress(item)}
                                            activeOpacity={0.7}
                                        >
                                            <View style={[styles.dropdownIcon, { backgroundColor: cfg.color + '18' }]}>
                                                <Icon name={cfg.icon as any} size={16} color={cfg.color} />
                                            </View>
                                            <View style={styles.dropdownItemContent}>
                                                <Text
                                                    style={[
                                                        styles.dropdownItemMsg,
                                                        { color: theme.text },
                                                        !item.isRead && { fontWeight: '700' },
                                                    ]}
                                                    numberOfLines={2}
                                                >
                                                    {item.message}
                                                </Text>
                                                <Text style={[styles.dropdownItemTime, { color: theme.muted }]}>
                                                    {notifTimeAgo(item.createdAt)}
                                                </Text>
                                            </View>
                                            {!item.isRead && <View style={[styles.dropdownDot, { backgroundColor: theme.accent }]} />}
                                        </TouchableOpacity>
                                    );
                                })
                            )}

                            {/* Footer */}
                            <TouchableOpacity
                                style={[styles.dropdownFooter, { borderTopColor: theme.borderLight }]}
                                onPress={() => {
                                    setShowNotifDropdown(false);
                                    router.push('/notifications');
                                }}
                            >
                                <Text style={[styles.dropdownFooterText, { color: theme.accent }]}>Xem tất cả thông báo →</Text>
                            </TouchableOpacity>
                        </Pressable>
                    </Pressable>
                </Modal>


                {/* ─── Hero Carousel ─── */}
                {featured.length > 0 && !selectedCategory && (
                    <View style={styles.carouselSection}>
                        <View style={styles.sectionHeaderRow}>
                            <View style={styles.sectionDot} />
                            <Text style={[styles.sectionLabel, { color: theme.text }]}>Nổi bật</Text>
                        </View>
                        <FlatList
                            ref={carouselRef}
                            data={featured}
                            renderItem={renderCarouselItem}
                            keyExtractor={(item) => `featured-${item.id}`}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            snapToInterval={CAROUSEL_ITEM_WIDTH + CAROUSEL_ITEM_SPACING}
                            decelerationRate="fast"
                            contentContainerStyle={styles.carouselList}
                            onScroll={onCarouselScroll}
                            onMomentumScrollEnd={onMomentumEnd}
                            onScrollBeginDrag={onScrollBeginDrag}
                            onScrollEndDrag={onScrollEndDrag}
                        />
                        {/* Dots */}
                        <View style={styles.dotsRow}>
                            {featured.map((_, i) => (
                                <View
                                    key={i}
                                    style={[
                                        styles.dot,
                                        {
                                            backgroundColor: i === activeSlide ? theme.accent : theme.borderLight,
                                            width: i === activeSlide ? 20 : 6,
                                        },
                                    ]}
                                />
                            ))}
                        </View>
                    </View>
                )}

                {/* ─── Category Filters ─── */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryRow}
                    style={styles.categoryContainer}
                >
                    <CategoryPill
                        label="Tất cả"
                        active={!selectedCategory}
                        onPress={() => setSelectedCategory(null)}
                    />
                    {categories.map((cat) => (
                        <CategoryPill
                            key={cat.id}
                            label={cat.name}
                            active={selectedCategory === cat.slug}
                            onPress={() => setSelectedCategory(cat.slug)}
                        />
                    ))}
                </ScrollView>

                {/* ─── Asymmetric Grid ─── */}
                {gridRows.length > 0 && (
                    <View style={styles.gridSection}>
                        <View style={styles.sectionHeaderRow}>
                            <View style={[styles.sectionDot, { backgroundColor: '#F59E0B' }]} />
                            <Text style={[styles.sectionLabel, { color: theme.text }]}>
                                {selectedCategory
                                    ? categories.find((c) => c.slug === selectedCategory)?.name || 'Bài viết'
                                    : 'Dành cho bạn'}
                            </Text>
                        </View>
                        {gridRows.map((row, idx) => renderAsymmetricRow(row, idx))}
                    </View>
                )}

                {/* ─── Trending ─── */}
                {!selectedCategory && trending.length > 0 && (
                    <View style={styles.trendingSection}>
                        <View style={styles.sectionHeaderRow}>
                            <View style={[styles.sectionDot, { backgroundColor: '#EF4444' }]} />
                            <Text style={[styles.sectionLabel, { color: theme.text }]}>Xu hướng</Text>
                            <Icon name="trending-up" size={16} color="#EF4444" style={{ marginLeft: 6 }} />
                        </View>
                        {trending.map((a, i) => renderTrendingItem(a, i))}
                    </View>
                )}

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: Spacing['3xl'],
    },

    // ─── Masthead ───
    masthead: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: GRID_PADDING,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.xxs,
    },
    mastheadLeft: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    brandName: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['3xl'],
        fontWeight: FontWeight.bold,
        letterSpacing: -0.5,
    },
    brandAccent: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['3xl'],
        fontWeight: FontWeight.bold,
        letterSpacing: -0.5,
    },
    mastheadRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    searchBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badge: {
        position: 'absolute',
        top: 2,
        right: 2,
        backgroundColor: '#EF4444',
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: '700',
    },
    dateText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        paddingHorizontal: GRID_PADDING,
        marginBottom: Spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 1.2,
    },

    // ─── Notification dropdown ───
    dropdownOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.35)',
    },
    dropdownPanel: {
        position: 'absolute',
        top: 100,
        right: 16,
        width: 320,
        maxWidth: '90%' as any,
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 12,
    },
    dropdownHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    dropdownTitle: {
        fontFamily: FontFamily.sansBold,
        fontSize: FontSize.md,
        fontWeight: FontWeight.bold,
    },
    dropdownMarkAll: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.xs,
    },
    dropdownLoading: {
        paddingVertical: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    dropdownIcon: {
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dropdownItemContent: {
        flex: 1,
        marginLeft: 10,
        marginRight: 6,
    },
    dropdownItemMsg: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        lineHeight: 16,
    },
    dropdownItemTime: {
        fontFamily: FontFamily.sans,
        fontSize: 10,
        marginTop: 2,
    },
    dropdownDot: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
    },
    dropdownFooter: {
        borderTopWidth: 1,
        paddingVertical: 13,
        alignItems: 'center',
    },
    dropdownFooterText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
    },

    // Quick nav
    quickNav: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: GRID_PADDING,
        marginBottom: Spacing.sm,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 10,
        gap: 8,
    },
    quickNavText: {
        flex: 1,
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
    },

    // ─── Carousel ───
    carouselSection: {
        marginBottom: Spacing.md,
    },
    carouselList: {
        paddingHorizontal: GRID_PADDING,
        gap: CAROUSEL_ITEM_SPACING,
    },
    carouselCard: {
        width: CAROUSEL_ITEM_WIDTH,
        height: 220,
        borderRadius: 20,
        overflow: 'hidden',
    },
    carouselImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    carouselOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        padding: Spacing.lg,
    },
    carouselBadge: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(99, 102, 241, 0.85)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        marginBottom: 8,
    },
    carouselBadgeText: {
        fontFamily: FontFamily.sans,
        fontSize: 10,
        fontWeight: FontWeight.semibold,
        color: '#FFF',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    carouselTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: '#FFF',
        lineHeight: FontSize.xl * LineHeight.tight,
        marginBottom: 6,
    },
    carouselMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    carouselMetaText: {
        fontFamily: FontFamily.sans,
        fontSize: 10,
        color: 'rgba(255,255,255,0.65)',
    },
    dotWhite: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: 'rgba(255,255,255,0.4)',
        marginHorizontal: 6,
    },

    // Dots
    dotsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Spacing.sm,
        gap: 5,
    },
    dot: {
        height: 6,
        borderRadius: 3,
    },

    // Section header
    sectionHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: GRID_PADDING,
        marginBottom: Spacing.sm,
    },
    sectionDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#2563EB',
        marginRight: 8,
    },
    sectionLabel: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.md,
        fontWeight: FontWeight.semibold,
    },

    // ─── Categories ───
    categoryContainer: {
        marginBottom: Spacing.lg,
    },
    categoryRow: {
        paddingHorizontal: GRID_PADDING,
        gap: Spacing.xs,
    },

    // ─── Asymmetric Grid ───
    gridSection: {
        marginBottom: Spacing.lg,
    },
    gridRow: {
        flexDirection: 'row',
        paddingHorizontal: GRID_PADDING,
        marginBottom: GRID_GAP,
        gap: GRID_GAP,
    },
    gridLargeCard: {
        width: SMALL_CARD_WIDTH,
        height: SMALL_CARD_WIDTH * 1.6,
        borderRadius: 16,
        overflow: 'hidden',
    },
    gridLargeImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    gridLargeOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        padding: Spacing.sm,
    },
    gridCategoryDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
    },
    gridCategoryDotText: {
        fontFamily: FontFamily.sans,
        fontSize: 11,
        fontWeight: FontWeight.bold,
        color: '#FFF',
    },
    gridLargeTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.base,
        fontWeight: FontWeight.bold,
        color: '#FFF',
        lineHeight: FontSize.base * LineHeight.tight,
        marginBottom: 4,
    },
    gridLargeAuthor: {
        fontFamily: FontFamily.sans,
        fontSize: 9,
        color: 'rgba(255,255,255,0.6)',
    },
    gridSmallColumn: {
        flex: 1,
    },
    gridSmallCard: {
        flex: 1,
        borderRadius: 14,
        overflow: 'hidden',
    },
    gridSmallImage: {
        width: '100%',
        height: 80,
    },
    gridSmallContent: {
        padding: Spacing.xs,
    },
    gridSmallCategory: {
        fontFamily: FontFamily.sans,
        fontSize: 8,
        fontWeight: FontWeight.semibold,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 3,
    },
    gridSmallTitle: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        lineHeight: FontSize.xs * LineHeight.tight,
        marginBottom: 4,
    },
    gridSmallMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    gridSmallMetaText: {
        fontFamily: FontFamily.sans,
        fontSize: 9,
    },

    // ─── Trending ───
    trendingSection: {
        marginTop: Spacing.sm,
    },
    trendingCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: GRID_PADDING,
        marginBottom: Spacing.sm,
        borderRadius: 14,
        borderWidth: 1,
        overflow: 'hidden',
        padding: Spacing.sm,
        gap: Spacing.sm,
    },
    trendingNumber: {
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    trendingNumberText: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.bold,
    },
    trendingContent: {
        flex: 1,
    },
    trendingCategory: {
        fontFamily: FontFamily.sans,
        fontSize: 8,
        fontWeight: FontWeight.semibold,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 2,
    },
    trendingTitle: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
        lineHeight: FontSize.sm * LineHeight.tight,
        marginBottom: 3,
    },
    trendingMeta: {
        fontFamily: FontFamily.sans,
        fontSize: 9,
    },
    trendingImage: {
        width: 56,
        height: 56,
        borderRadius: 12,
    },
});
