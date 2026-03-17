import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    Image,
    RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useAuthStore } from '../../src/store/authStore';
import { userApi, PublicProfile } from '../../src/services/userApi';
import { followApi } from '../../src/services/followApi';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { ArticleCard } from '../../src/components/shared/ArticleCard';
import { EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Palette } from '../../src/constants/colors';
import { Article } from '../../src/types/article';

export default function AuthorProfileScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const currentUser = useAuthStore((s) => s.user);

    const [profile, setProfile] = useState<PublicProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);
    const [followLoading, setFollowLoading] = useState(false);
    const [followerCount, setFollowerCount] = useState(0);

    const isSelf = currentUser?.id === id;

    const fetchProfile = useCallback(async () => {
        try {
            const res = await userApi.getPublicProfile(id!);
            setProfile(res.data.data);
            setFollowerCount(res.data.data.followerCount);
        } catch {
            setProfile(null);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [id]);

    const checkFollowStatus = useCallback(async () => {
        if (!currentUser || isSelf) return;
        try {
            const res = await followApi.check(id!);
            setIsFollowing(res.data.data.following);
        } catch {
            /* ignore */
        }
    }, [id, currentUser, isSelf]);

    useEffect(() => {
        fetchProfile();
        checkFollowStatus();
    }, [fetchProfile, checkFollowStatus]);

    const handleToggleFollow = async () => {
        if (followLoading || !currentUser) return;
        setFollowLoading(true);
        try {
            const res = await followApi.toggle(id!);
            setIsFollowing(res.data.data.following);
            setFollowerCount(res.data.data.followerCount);
        } catch {
            /* ignore */
        } finally {
            setFollowLoading(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        fetchProfile();
        checkFollowStatus();
    };

    const handleArticlePress = (article: Article) => {
        router.push(`/article/${article.id}`);
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Tác giả" showBack />
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={theme.accent} />
                </View>
            </SafeAreaView>
        );
    }

    if (!profile) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Tác giả" showBack />
                <EmptyState title="Không tìm thấy" message="Tác giả không tồn tại hoặc đã bị xóa" />
            </SafeAreaView>
        );
    }

    const initial = profile.name?.charAt(0)?.toUpperCase() || '?';

    const HeaderComponent = () => (
        <View style={styles.headerWrap}>
            {/* Avatar + Name */}
            <View style={styles.profileRow}>
                {profile.avatarUrl ? (
                    <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} />
                ) : (
                    <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: theme.accentLight }]}>
                        <Text style={[styles.avatarInitial, { color: theme.accent }]}>{initial}</Text>
                    </View>
                )}

                <View style={styles.profileInfo}>
                    <Text style={[styles.name, { color: theme.text }]}>{profile.name}</Text>
                    {profile.role === 'author' && (
                        <Text style={[styles.badge, { color: theme.accent }]}>✍️ Tác giả</Text>
                    )}
                </View>
            </View>

            {/* Bio */}
            {!!profile.bio && (
                <Text style={[styles.bio, { color: theme.secondary }]}>{profile.bio}</Text>
            )}

            {/* Stats Row */}
            <View style={styles.statsRow}>
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: theme.text }]}>{profile.articleCount}</Text>
                    <Text style={[styles.statLabel, { color: theme.muted }]}>Bài viết</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: theme.text }]}>{followerCount}</Text>
                    <Text style={[styles.statLabel, { color: theme.muted }]}>Người theo dõi</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: theme.text }]}>{profile.followingCount}</Text>
                    <Text style={[styles.statLabel, { color: theme.muted }]}>Đang theo dõi</Text>
                </View>
            </View>

            {/* Follow Button (hidden for self) */}
            {!isSelf && currentUser && (
                <TouchableOpacity
                    style={[
                        styles.followBtn,
                        isFollowing
                            ? { backgroundColor: theme.surfaceElevated, borderColor: theme.border, borderWidth: 1 }
                            : { backgroundColor: Palette.blue500 },
                    ]}
                    onPress={handleToggleFollow}
                    disabled={followLoading}
                    activeOpacity={0.7}
                >
                    {followLoading ? (
                        <ActivityIndicator size="small" color={isFollowing ? theme.text : '#FFF'} />
                    ) : (
                        <Text
                            style={[
                                styles.followBtnText,
                                { color: isFollowing ? theme.text : '#FFF' },
                            ]}
                        >
                            {isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
                        </Text>
                    )}
                </TouchableOpacity>
            )}

            {/* Section title */}
            {profile.recentArticles.length > 0 && (
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    Bài viết gần đây
                </Text>
            )}
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title={profile.name} showBack />
            {profile.recentArticles.length === 0 ? (
                <>
                    <HeaderComponent />
                    <EmptyState title="Chưa có bài viết" message="Tác giả chưa đăng bài viết nào" />
                </>
            ) : (
                <FlatList
                    data={profile.recentArticles}
                    keyExtractor={(item: any) => item._id || item.id}
                    ListHeaderComponent={<HeaderComponent />}
                    renderItem={({ item }) => (
                        <ArticleCard article={item} onPress={handleArticlePress} />
                    )}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.accent} />
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { paddingBottom: Spacing['3xl'] },

    headerWrap: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.md,
    },

    profileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarInitial: {
        fontSize: 28,
        fontFamily: FontFamily.sansBold,
        fontWeight: FontWeight.bold,
    },
    profileInfo: {
        marginLeft: Spacing.md,
        flex: 1,
    },
    name: {
        fontSize: FontSize['xl'],
        fontFamily: FontFamily.sansBold,
        fontWeight: FontWeight.bold,
    },
    badge: {
        fontSize: FontSize.sm,
        fontFamily: FontFamily.sansMedium,
        marginTop: 2,
    },

    bio: {
        fontSize: FontSize.sm,
        fontFamily: FontFamily.sans,
        lineHeight: 20,
        marginBottom: Spacing.md,
    },

    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingVertical: Spacing.md,
        marginBottom: Spacing.md,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: FontSize.lg,
        fontFamily: FontFamily.sansBold,
        fontWeight: FontWeight.bold,
    },
    statLabel: {
        fontSize: FontSize.xs,
        fontFamily: FontFamily.sans,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 30,
    },

    followBtn: {
        paddingVertical: Spacing.sm,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
    },
    followBtnText: {
        fontSize: FontSize.sm,
        fontFamily: FontFamily.sansMedium,
        fontWeight: FontWeight.semibold,
    },

    sectionTitle: {
        fontSize: FontSize.lg,
        fontFamily: FontFamily.sansBold,
        fontWeight: FontWeight.bold,
    },
});
