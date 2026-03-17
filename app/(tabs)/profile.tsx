import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/hooks/useTheme';
import { useScaledFont } from '../../src/hooks/useScaledFont';
import { useAuthStore } from '../../src/store/authStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { useConfirm } from '../../src/components/shared/ConfirmDialog';
import { useToast } from '../../src/components/shared/ToastProvider';
import { Icon, IconName } from '../../src/components/shared/Icon';
import { Avatar, Badge } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Shadows } from '../../src/constants/shadows';

// ── Reusable row inside a settings card ────────────────────────────────
interface SettingsRowProps {
    icon: IconName;
    label: string;
    right?: React.ReactNode;
    onPress?: () => void;
    destructive?: boolean;
}
function SettingsRow({ icon, label, right, onPress, destructive }: SettingsRowProps) {
    const theme = useTheme();
    const sf = useScaledFont();
    const Wrapper = onPress ? TouchableOpacity : View;
    return (
        <Wrapper
            onPress={onPress}
            activeOpacity={0.65}
            style={styles.settingsRow}
        >
            <View style={[styles.settingsIconWrap, { backgroundColor: destructive ? '#FEE2E2' : theme.accentLight }]}>
                <Icon name={icon} size={16} color={destructive ? '#DC2626' : theme.accent} />
            </View>
            <Text
                style={[
                    styles.settingsLabel,
                    { color: destructive ? '#DC2626' : theme.text, fontSize: sf(FontSize.base) },
                ]}
            >
                {label}
            </Text>
            <View style={{ flex: 1 }} />
            {right ?? (onPress ? <Icon name="chevron-forward" size={18} color={theme.muted} /> : null)}
        </Wrapper>
    );
}

// ── Font‑size pill selector ────────────────────────────────────────────
function FontSizeSelector() {
    const theme = useTheme();
    const sf = useScaledFont();
    const fontSize = useSettingsStore((s) => s.fontSize);
    const setFontSize = useSettingsStore((s) => s.setFontSize);

    const options: { label: string; value: 'small' | 'medium' | 'large' }[] = [
        { label: 'Nhỏ', value: 'small' },
        { label: 'Vừa', value: 'medium' },
        { label: 'Lớn', value: 'large' },
    ];

    return (
        <View style={styles.fontSizeRow}>
            {options.map((opt) => {
                const active = fontSize === opt.value;
                return (
                    <TouchableOpacity
                        key={opt.value}
                        onPress={() => setFontSize(opt.value)}
                        style={[
                            styles.fontSizePill,
                            {
                                backgroundColor: active ? theme.accent : theme.surfaceElevated,
                                borderColor: active ? theme.accent : theme.border,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.fontSizePillText,
                                { color: active ? '#FFF' : theme.secondary, fontSize: sf(FontSize.xs) },
                            ]}
                        >
                            {opt.label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

// ── Main ───────────────────────────────────────────────────────────────
export default function ProfileScreen() {
    const theme = useTheme();
    const sf = useScaledFont();
    const router = useRouter();
    const { confirm } = useConfirm();
    const toast = useToast();

    const user = useAuthStore((s) => s.user);
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const logout = useAuthStore((s) => s.logout);

    const isDarkMode = useSettingsStore((s) => s.isDarkMode);
    const toggleDarkMode = useSettingsStore((s) => s.toggleDarkMode);

    const handleLogout = () => {
        confirm({
            title: 'Đăng xuất',
            message: 'Bạn có chắc muốn đăng xuất không?',
            confirmText: 'Đăng xuất',
            cancelText: 'Hủy',
            destructive: true,
            onConfirm: async () => {
                await logout();
                toast.success('Đã đăng xuất');
            },
        });
    };

    const roleLabel = user?.role === 'admin' ? 'Quản trị viên' : user?.role === 'author' ? 'Tác giả' : 'Độc giả';
    const roleBadge = user?.role === 'admin' ? 'warning' : user?.role === 'author' ? 'accent' : 'muted';

    // ── Not logged in ──────────────────────────────────────────────────
    if (!isAuthenticated || !user) {
        return (
            <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
                <ScrollView contentContainerStyle={styles.guestContainer}>
                    <View style={[styles.guestCard, { backgroundColor: theme.card }, Shadows.card]}>
                        <View style={[styles.guestIconWrap, { backgroundColor: theme.accentLight }]}>
                            <Icon name="person-outline" size={36} color={theme.accent} />
                        </View>
                        <Text style={[styles.guestTitle, { color: theme.text, fontSize: sf(FontSize.xl) }]}>
                            Chào mừng bạn!
                        </Text>
                        <Text style={[styles.guestDesc, { color: theme.secondary, fontSize: sf(FontSize.base) }]}>
                            Đăng nhập để lưu bài viết, bình luận và theo dõi tác giả yêu thích.
                        </Text>
                        <TouchableOpacity
                            style={[styles.primaryBtn, { backgroundColor: theme.accent }]}
                            onPress={() => router.push('/(auth)/login')}
                        >
                            <Text style={[styles.primaryBtnText, { fontSize: sf(FontSize.base) }]}>
                                Đăng nhập
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.outlineBtn, { borderColor: theme.accent }]}
                            onPress={() => router.push('/(auth)/register')}
                        >
                            <Text style={[styles.outlineBtnText, { color: theme.accent, fontSize: sf(FontSize.base) }]}>
                                Đăng ký
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Settings still available for guests */}
                    <View style={[styles.sectionCard, { backgroundColor: theme.card }, Shadows.card]}>
                        <Text style={[styles.sectionTitle, { color: theme.text, fontSize: sf(FontSize.lg) }]}>
                            Cài đặt
                        </Text>
                        <SettingsRow
                            icon="moon-outline"
                            label="Chế độ tối"
                            right={
                                <Switch
                                    value={isDarkMode}
                                    onValueChange={toggleDarkMode}
                                    trackColor={{ false: theme.border, true: theme.accent }}
                                    thumbColor="#FFF"
                                />
                            }
                        />
                        <SettingsRow
                            icon="text-outline"
                            label="Cỡ chữ"
                            right={<FontSizeSelector />}
                        />
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    // ── Logged in ──────────────────────────────────────────────────────
    return (
        <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Profile card – unified hero + stats */}
                <View style={[styles.profileCard, { backgroundColor: theme.card }, Shadows.card]}>
                    {/* Avatar + info */}
                    <View style={styles.profileTop}>
                        <View style={[styles.avatarRing, { borderColor: theme.accent }]}>
                            <Avatar name={user.name} imageUrl={user.avatarUrl} size={68} />
                        </View>
                        <View style={styles.profileInfo}>
                            <View style={styles.nameRow}>
                                <Text
                                    style={[styles.profileName, { color: theme.text, fontSize: sf(FontSize.xl) }]}
                                    numberOfLines={1}
                                >
                                    {user.name}
                                </Text>
                                <Badge text={roleLabel} variant={roleBadge as any} />
                            </View>
                            <Text
                                style={[styles.profileEmail, { color: theme.secondary, fontSize: sf(FontSize.sm) }]}
                                numberOfLines={1}
                            >
                                {user.email}
                            </Text>
                        </View>
                    </View>

                    {/* Stats bar */}
                    <View style={[styles.statsBar, { borderTopColor: theme.borderLight }]}>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.text, fontSize: sf(FontSize.lg) }]}>
                                {user.articleCount ?? 0}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.muted, fontSize: sf(FontSize.xxs) }]}>
                                Bài viết
                            </Text>
                        </View>
                        <View style={[styles.statDivider, { backgroundColor: theme.borderLight }]} />
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.text, fontSize: sf(FontSize.lg) }]}>
                                {user.followersCount ?? 0}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.muted, fontSize: sf(FontSize.xxs) }]}>
                                Theo dõi
                            </Text>
                        </View>
                        <View style={[styles.statDivider, { backgroundColor: theme.borderLight }]} />
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.text, fontSize: sf(FontSize.lg) }]}>
                                {user.followingCount ?? 0}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.muted, fontSize: sf(FontSize.xxs) }]}>
                                Đang theo dõi
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Settings */}
                <View style={[styles.sectionCard, { backgroundColor: theme.card }, Shadows.card]}>
                    <Text style={[styles.sectionTitle, { color: theme.text, fontSize: sf(FontSize.lg) }]}>
                        Cài đặt
                    </Text>
                    <SettingsRow
                        icon="moon-outline"
                        label="Chế độ tối"
                        right={
                            <Switch
                                value={isDarkMode}
                                onValueChange={toggleDarkMode}
                                trackColor={{ false: theme.border, true: theme.accent }}
                                thumbColor="#FFF"
                            />
                        }
                    />
                    <SettingsRow
                        icon="text-outline"
                        label="Cỡ chữ"
                        right={<FontSizeSelector />}
                    />
                </View>

                {/* Account */}
                <View style={[styles.sectionCard, { backgroundColor: theme.card }, Shadows.card]}>
                    <Text style={[styles.sectionTitle, { color: theme.text, fontSize: sf(FontSize.lg) }]}>
                        Tài khoản
                    </Text>
                    <SettingsRow icon="create-outline" label="Chỉnh sửa hồ sơ" onPress={() => router.push('/edit-profile')} />
                    <SettingsRow icon="lock-closed-outline" label="Đổi mật khẩu" onPress={() => router.push('/change-password')} />
                    {user.role === 'user' && (
                        <SettingsRow icon="pencil-outline" label="Yêu cầu làm tác giả" onPress={() => router.push('/request-author')} />
                    )}
                </View>

                {/* Author section */}
                {(user.role === 'author' || user.role === 'admin') && (
                    <View style={[styles.sectionCard, { backgroundColor: theme.card }, Shadows.card]}>
                        <Text style={[styles.sectionTitle, { color: theme.text, fontSize: sf(FontSize.lg) }]}>
                            Tác giả
                        </Text>
                        <SettingsRow icon="document-text-outline" label="Bài viết của tôi" onPress={() => router.push('/(author)/articles')} />
                        <SettingsRow icon="add-circle-outline" label="Tạo bài viết" onPress={() => router.push('/(author)/create')} />
                    </View>
                )}

                {/* Admin section */}
                {user.role === 'admin' && (
                    <View style={[styles.sectionCard, { backgroundColor: theme.card }, Shadows.card]}>
                        <Text style={[styles.sectionTitle, { color: theme.text, fontSize: sf(FontSize.lg) }]}>
                            Quản trị
                        </Text>
                        <SettingsRow icon="shield-checkmark-outline" label="Kiểm duyệt" onPress={() => router.push('/(admin)/moderation')} />
                        <SettingsRow icon="list-outline" label="Danh mục" onPress={() => router.push('/(admin)/categories')} />
                        <SettingsRow icon="people-outline" label="Người dùng" onPress={() => router.push('/(admin)/users')} />
                        <SettingsRow icon="person-add-outline" label="Yêu cầu tác giả" onPress={() => router.push('/(admin)/author-requests')} />
                    </View>
                )}

                {/* Logout */}
                <View style={[styles.sectionCard, { backgroundColor: theme.card }, Shadows.card]}>
                    <SettingsRow icon="log-out-outline" label="Đăng xuất" onPress={handleLogout} destructive />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// ── Styles ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    safe: { flex: 1 },

    /* Guest */
    guestContainer: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: Spacing.lg,
    },
    guestCard: {
        borderRadius: 16,
        padding: Spacing.xl,
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    guestIconWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    guestTitle: {
        fontFamily: FontFamily.serif,
        fontWeight: FontWeight.bold,
        marginBottom: Spacing.xs,
        textAlign: 'center',
    },
    guestDesc: {
        fontFamily: FontFamily.sans,
        textAlign: 'center',
        marginBottom: Spacing.lg,
        lineHeight: 22,
    },
    primaryBtn: {
        width: '100%',
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    primaryBtnText: {
        fontFamily: FontFamily.sansMedium,
        fontWeight: FontWeight.semibold,
        color: '#FFF',
    },
    outlineBtn: {
        width: '100%',
        height: 48,
        borderRadius: 12,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    outlineBtnText: {
        fontFamily: FontFamily.sansMedium,
        fontWeight: FontWeight.semibold,
    },

    /* Profile card */
    profileCard: {
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.md,
        borderRadius: 14,
        overflow: 'hidden',
    },
    profileTop: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        gap: Spacing.md,
    },
    avatarRing: {
        borderWidth: 2.5,
        borderRadius: 40,
        padding: 2.5,
    },
    profileInfo: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginBottom: 4,
    },
    profileName: {
        fontFamily: FontFamily.serif,
        fontWeight: FontWeight.bold,
        flexShrink: 1,
    },
    profileEmail: {
        fontFamily: FontFamily.sans,
    },

    /* Stats */
    statsBar: {
        flexDirection: 'row',
        borderTopWidth: StyleSheet.hairlineWidth,
        paddingVertical: Spacing.md,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontFamily: FontFamily.serif,
        fontWeight: FontWeight.bold,
    },
    statLabel: {
        fontFamily: FontFamily.sans,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 2,
    },
    statDivider: {
        width: StyleSheet.hairlineWidth,
        height: '80%' as any,
        alignSelf: 'center',
    },

    /* Section cards */
    sectionCard: {
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.md,
        borderRadius: 14,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
    },
    sectionTitle: {
        fontFamily: FontFamily.serif,
        fontWeight: FontWeight.bold,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.xs,
    },

    /* Settings row */
    settingsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xs,
    },
    settingsIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    settingsLabel: {
        fontFamily: FontFamily.sans,
    },

    /* Font size selector */
    fontSizeRow: {
        flexDirection: 'row',
        gap: Spacing.xs,
    },
    fontSizePill: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: 20,
        borderWidth: 1,
    },
    fontSizePillText: {
        fontFamily: FontFamily.sansMedium,
        fontWeight: FontWeight.medium,
    },
});
