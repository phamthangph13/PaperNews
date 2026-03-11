import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { useAuthStore } from '../../src/store/authStore';
import { ArticleCard } from '../../src/components/shared/ArticleCard';
import { CategoryPill } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { mockCategories } from '../../src/data/categories';
import { Article } from '../../src/types/article';

export default function HomeScreen() {
    const theme = useTheme();
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const getPublishedArticles = useArticleStore((s) => s.getPublishedArticles);
    const getFeaturedArticles = useArticleStore((s) => s.getFeaturedArticles);

    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const published = getPublishedArticles();
    const featured = getFeaturedArticles();

    const filteredArticles = selectedCategory
        ? published.filter((a) => a.categorySlug === selectedCategory)
        : published;

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    const today = new Date().toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <FlatList
                data={filteredArticles.filter((a) => !a.isFeatured)}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={
                    <>
                        {/* Masthead */}
                        <View style={[styles.masthead, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.brandName, { color: theme.text }]}>PaperNews</Text>
                            <Text style={[styles.date, { color: theme.muted }]}>{today}</Text>
                        </View>

                        {/* Role switcher (demo) */}
                        <View style={[styles.roleSwitcher, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.roleLabel, { color: theme.muted }]}>Vai trò: </Text>
                            {(['user', 'author', 'admin'] as const).map((role) => (
                                <TouchableOpacity
                                    key={role}
                                    onPress={() => useAuthStore.getState().switchRole(role)}
                                    style={[
                                        styles.roleButton,
                                        {
                                            backgroundColor: user?.role === role ? theme.text : 'transparent',
                                            borderColor: theme.border,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.roleButtonText,
                                            { color: user?.role === role ? theme.bg : theme.secondary },
                                        ]}
                                    >
                                        {role.charAt(0).toUpperCase() + role.slice(1)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Quick nav for author/admin */}
                        {user?.role === 'author' && (
                            <TouchableOpacity
                                style={[styles.quickNav, { borderBottomColor: theme.border }]}
                                onPress={() => router.push('/(author)/dashboard')}
                            >
                                <Text style={[styles.quickNavText, { color: theme.accent }]}>
                                    Mở Author Dashboard →
                                </Text>
                            </TouchableOpacity>
                        )}
                        {user?.role === 'admin' && (
                            <TouchableOpacity
                                style={[styles.quickNav, { borderBottomColor: theme.border }]}
                                onPress={() => router.push('/(admin)/dashboard')}
                            >
                                <Text style={[styles.quickNavText, { color: theme.accent }]}>
                                    Mở Admin Dashboard →
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Featured */}
                        {featured.length > 0 && !selectedCategory && (
                            <ArticleCard
                                article={featured[0]}
                                onPress={handleArticlePress}
                                variant="featured"
                            />
                        )}

                        {/* Category filters */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.categoryRow}
                            style={[styles.categoryContainer, { borderBottomColor: theme.border }]}
                        >
                            <CategoryPill
                                name="Tất cả"
                                isActive={!selectedCategory}
                                onPress={() => setSelectedCategory(null)}
                            />
                            {mockCategories.map((cat) => (
                                <CategoryPill
                                    key={cat.id}
                                    name={cat.name}
                                    isActive={selectedCategory === cat.slug}
                                    onPress={() => setSelectedCategory(cat.slug)}
                                />
                            ))}
                        </ScrollView>

                        {/* Section header */}
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                {selectedCategory
                                    ? mockCategories.find((c) => c.slug === selectedCategory)?.name
                                    : 'Mới nhất'}
                            </Text>
                        </View>
                    </>
                }
                renderItem={({ item }) => (
                    <ArticleCard article={item} onPress={handleArticlePress} />
                )}
                contentContainerStyle={styles.listContent}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    masthead: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.md,
        borderBottomWidth: 2,
        alignItems: 'center',
    },
    brandName: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['3xl'],
        fontWeight: FontWeight.bold,
        letterSpacing: -0.5,
    },
    date: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        marginTop: Spacing.xxs,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    roleSwitcher: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    roleLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        marginRight: Spacing.xs,
    },
    roleButton: {
        paddingVertical: Spacing.xxs,
        paddingHorizontal: Spacing.sm,
        borderWidth: 1,
        borderRadius: 4,
        marginRight: Spacing.xs,
    },
    roleButtonText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
    },
    quickNav: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    quickNavText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
    },
    categoryContainer: {
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    categoryRow: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        gap: Spacing.xs,
    },
    sectionHeader: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.xs,
    },
    sectionTitle: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    listContent: {
        paddingBottom: Spacing['3xl'],
    },
});
