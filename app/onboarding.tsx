import React, { useRef, useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    ScrollView,
    TouchableOpacity,
    Animated,
    Platform,
    NativeScrollEvent,
    NativeSyntheticEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/hooks/useTheme';
import { markOnboardingSeen } from '../src/services/onboardingStorage';
import { FontFamily, FontSize, FontWeight } from '../src/constants/typography';
import { Spacing, BorderRadius } from '../src/constants/spacing';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ── Page data ────────────────────────────────────────────────
interface OnboardingPage {
    icon: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    title: string;
    subtitle: string;
    description: string;
}

const PAGES: OnboardingPage[] = [
    {
        icon: 'newspaper-outline',
        iconBg: '#EFF6FF',
        title: 'Tin tức chất lượng',
        subtitle: 'Được chọn lọc mỗi ngày',
        description:
            'Đọc những bài viết chất lượng từ các tác giả uy tín, được biên tập cẩn thận và cập nhật liên tục.',
    },
    {
        icon: 'bookmark-outline',
        iconBg: '#F0FDF4',
        title: 'Lưu & Đọc sau',
        subtitle: 'Không bỏ lỡ bài viết hay',
        description:
            'Lưu lại những bài viết yêu thích, tạo bộ sưu tập cá nhân và đọc bất cứ lúc nào, kể cả khi offline.',
    },
    {
        icon: 'sparkles-outline',
        iconBg: '#FEF3C7',
        title: 'Cá nhân hóa',
        subtitle: 'Nội dung dành riêng cho bạn',
        description:
            'Thuật toán thông minh gợi ý bài viết phù hợp sở thích, giúp bạn khám phá những chủ đề mới mẻ.',
    },
];

// ── Component ────────────────────────────────────────────────
export default function OnboardingScreen() {
    const theme = useTheme();
    const router = useRouter();

    const scrollRef = useRef<ScrollView>(null);
    const [currentPage, setCurrentPage] = useState(0);

    // Animation values per page
    const fadeAnims = useRef(PAGES.map(() => new Animated.Value(0))).current;
    const slideAnims = useRef(PAGES.map(() => new Animated.Value(40))).current;
    const iconScales = useRef(PAGES.map(() => new Animated.Value(0.6))).current;

    // Animate current page in
    useEffect(() => {
        const fade = fadeAnims[currentPage];
        const slide = slideAnims[currentPage];
        const scale = iconScales[currentPage];

        // Reset
        fade.setValue(0);
        slide.setValue(40);
        scale.setValue(0.6);

        Animated.parallel([
            Animated.timing(fade, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }),
            Animated.spring(slide, {
                toValue: 0,
                damping: 15,
                stiffness: 100,
                useNativeDriver: true,
            }),
            Animated.spring(scale, {
                toValue: 1,
                damping: 12,
                stiffness: 120,
                useNativeDriver: true,
            }),
        ]).start();
    }, [currentPage]);

    // ── Scroll handler ───────────────────────────────────────
    const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const page = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
        if (page !== currentPage && page >= 0 && page < PAGES.length) {
            setCurrentPage(page);
        }
    };

    const goToPage = (page: number) => {
        scrollRef.current?.scrollTo({ x: page * SCREEN_WIDTH, animated: true });
        setCurrentPage(page);
    };

    // ── Finish onboarding ────────────────────────────────────
    const handleFinish = async () => {
        await markOnboardingSeen();
        router.replace('/(auth)/login');
    };

    const isLastPage = currentPage === PAGES.length - 1;

    return (
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
            {/* ── Skip button ──────────────────────────────── */}
            <TouchableOpacity
                style={styles.skipButton}
                onPress={handleFinish}
                activeOpacity={0.7}
            >
                <Text style={[styles.skipText, { color: theme.muted }]}>Bỏ qua</Text>
            </TouchableOpacity>

            {/* ── Pages ────────────────────────────────────── */}
            <ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleScroll}
                scrollEventThrottle={16}
                style={styles.scrollView}
            >
                {PAGES.map((page, index) => (
                    <View key={index} style={styles.page}>
                        {/* Icon circle */}
                        <Animated.View
                            style={[
                                styles.iconCircle,
                                {
                                    backgroundColor: page.iconBg,
                                    opacity: fadeAnims[index],
                                    transform: [{ scale: iconScales[index] }],
                                },
                            ]}
                        >
                            <Ionicons
                                name={page.icon}
                                size={48}
                                color={theme.accent}
                            />
                        </Animated.View>

                        {/* Text content */}
                        <Animated.View
                            style={[
                                styles.textContent,
                                {
                                    opacity: fadeAnims[index],
                                    transform: [{ translateY: slideAnims[index] }],
                                },
                            ]}
                        >
                            <Text style={[styles.pageTitle, { color: theme.text }]}>
                                {page.title}
                            </Text>
                            <Text style={[styles.pageSubtitle, { color: theme.accent }]}>
                                {page.subtitle}
                            </Text>
                            <Text style={[styles.pageDescription, { color: theme.secondary }]}>
                                {page.description}
                            </Text>
                        </Animated.View>
                    </View>
                ))}
            </ScrollView>

            {/* ── Bottom controls ──────────────────────────── */}
            <View style={styles.bottomArea}>
                {/* Dot indicators */}
                <View style={styles.dots}>
                    {PAGES.map((_, index) => {
                        const isActive = index === currentPage;
                        return (
                            <TouchableOpacity
                                key={index}
                                onPress={() => goToPage(index)}
                                activeOpacity={0.7}
                            >
                                <View
                                    style={[
                                        styles.dot,
                                        {
                                            backgroundColor: isActive
                                                ? theme.accent
                                                : theme.border,
                                            width: isActive ? 24 : 8,
                                        },
                                    ]}
                                />
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Action button */}
                <TouchableOpacity
                    style={[
                        styles.actionButton,
                        {
                            backgroundColor: theme.accent,
                            ...(isLastPage && styles.actionButtonWide),
                        },
                    ]}
                    onPress={
                        isLastPage ? handleFinish : () => goToPage(currentPage + 1)
                    }
                    activeOpacity={0.85}
                >
                    {isLastPage ? (
                        <Text style={styles.actionButtonText}>Bắt đầu</Text>
                    ) : (
                        <View style={styles.actionButtonInner}>
                            <Text style={styles.actionButtonText}>Tiếp theo</Text>
                            <Ionicons
                                name="arrow-forward"
                                size={18}
                                color="#FFFFFF"
                                style={{ marginLeft: 6 }}
                            />
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* ── Page counter  ────────────────────────────── */}
            <Text style={[styles.pageCounter, { color: theme.muted }]}>
                {currentPage + 1} / {PAGES.length}
            </Text>
        </View>
    );
}

// ── Styles ───────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    // Skip
    skipButton: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 56 : 40,
        right: Spacing.lg,
        zIndex: 10,
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.md,
    },
    skipText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.medium,
    },

    // Pages scroll
    scrollView: {
        flex: 1,
    },
    page: {
        width: SCREEN_WIDTH,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing['2xl'],
    },

    // Icon
    iconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing['2xl'],
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.08,
                shadowRadius: 24,
            },
            android: {
                elevation: 8,
            },
            default: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.08,
                shadowRadius: 24,
            },
        }),
    },

    // Text
    textContent: {
        alignItems: 'center',
        maxWidth: 320,
    },
    pageTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['2xl'],
        fontWeight: FontWeight.bold,
        textAlign: 'center',
        marginBottom: Spacing.xs,
        letterSpacing: -0.3,
    },
    pageSubtitle: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.semibold,
        textAlign: 'center',
        marginBottom: Spacing.lg,
        letterSpacing: 0.2,
    },
    pageDescription: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.regular,
        textAlign: 'center',
        lineHeight: FontSize.base * 1.6,
    },

    // Bottom
    bottomArea: {
        paddingHorizontal: Spacing['2xl'],
        paddingBottom: Platform.OS === 'ios' ? 48 : 32,
        alignItems: 'center',
        gap: Spacing.xl,
    },

    // Dots
    dots: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    dot: {
        height: 8,
        borderRadius: 4,
    },

    // Action button
    actionButton: {
        height: 52,
        borderRadius: 26,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing['2xl'],
        minWidth: 160,
        ...Platform.select({
            ios: {
                shadowColor: '#2563EB',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
            },
            android: {
                elevation: 6,
            },
            default: {
                shadowColor: '#2563EB',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
            },
        }),
    },
    actionButtonWide: {
        minWidth: 200,
    },
    actionButtonInner: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionButtonText: {
        color: '#FFFFFF',
        fontFamily: FontFamily.sans,
        fontSize: FontSize.md,
        fontWeight: FontWeight.semibold,
        letterSpacing: 0.3,
    },

    // Page counter
    pageCounter: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? 16 : 8,
        alignSelf: 'center',
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.regular,
        letterSpacing: 1,
    },
});
