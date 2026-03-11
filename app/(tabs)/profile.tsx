import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useAuthStore } from '../../src/store/authStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { Avatar, Divider } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';

export default function ProfileScreen() {
    const theme = useTheme();
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const { isDarkMode, toggleDarkMode, fontSize, setFontSize } = useSettingsStore();

    if (!user) return null;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Profile header */}
                <View style={styles.profileHeader}>
                    <Avatar initial={user.avatarInitial} size={64} />
                    <Text style={[styles.name, { color: theme.text }]}>{user.name}</Text>
                    <Text style={[styles.email, { color: theme.muted }]}>{user.email}</Text>
                    {user.bio ? (
                        <Text style={[styles.bio, { color: theme.secondary }]}>{user.bio}</Text>
                    ) : null}
                    <View style={[styles.roleBadge, { borderColor: theme.accent }]}>
                        <Text style={[styles.roleText, { color: theme.accent }]}>
                            {user.role.toUpperCase()}
                        </Text>
                    </View>
                </View>

                <Divider />

                {/* Settings */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.muted }]}>Cài đặt</Text>

                    {/* Dark mode */}
                    <TouchableOpacity
                        style={[styles.settingRow, { borderBottomColor: theme.border }]}
                        onPress={toggleDarkMode}
                    >
                        <Text style={[styles.settingLabel, { color: theme.text }]}>Chế độ tối</Text>
                        <Text style={[styles.settingValue, { color: theme.secondary }]}>
                            {isDarkMode ? 'Bật' : 'Tắt'}
                        </Text>
                    </TouchableOpacity>

                    {/* Font size */}
                    <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.settingLabel, { color: theme.text }]}>Cỡ chữ</Text>
                        <View style={styles.fontSizeOptions}>
                            {(['small', 'medium', 'large'] as const).map((size) => (
                                <TouchableOpacity
                                    key={size}
                                    onPress={() => setFontSize(size)}
                                    style={[
                                        styles.fontSizeButton,
                                        {
                                            backgroundColor: fontSize === size ? theme.text : 'transparent',
                                            borderColor: theme.border,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.fontSizeText,
                                            { color: fontSize === size ? theme.bg : theme.secondary },
                                        ]}
                                    >
                                        {size === 'small' ? 'Nhỏ' : size === 'medium' ? 'Vừa' : 'Lớn'}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>

                <Divider />

                {/* Navigation links */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.muted }]}>Điều hướng</Text>

                    {user.role === 'author' && (
                        <TouchableOpacity
                            style={[styles.navRow, { borderBottomColor: theme.border }]}
                            onPress={() => router.push('/(author)/dashboard')}
                        >
                            <Text style={[styles.navText, { color: theme.text }]}>Author Dashboard</Text>
                            <Text style={[styles.navArrow, { color: theme.muted }]}>→</Text>
                        </TouchableOpacity>
                    )}

                    {user.role === 'admin' && (
                        <TouchableOpacity
                            style={[styles.navRow, { borderBottomColor: theme.border }]}
                            onPress={() => router.push('/(admin)/dashboard')}
                        >
                            <Text style={[styles.navText, { color: theme.text }]}>Admin Dashboard</Text>
                            <Text style={[styles.navArrow, { color: theme.muted }]}>→</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        style={[styles.navRow, { borderBottomColor: theme.border }]}
                        onPress={() => useAuthStore.getState().logout()}
                    >
                        <Text style={[styles.navText, { color: theme.danger }]}>Đăng xuất</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingBottom: Spacing['3xl'] },
    profileHeader: {
        alignItems: 'center',
        paddingVertical: Spacing['2xl'],
        paddingHorizontal: Spacing.lg,
    },
    name: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        marginTop: Spacing.md,
    },
    email: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        marginTop: Spacing.xxs,
    },
    bio: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        marginTop: Spacing.xs,
        textAlign: 'center',
        lineHeight: 20,
    },
    roleBadge: {
        marginTop: Spacing.sm,
        borderWidth: 1,
        borderRadius: 4,
        paddingVertical: 2,
        paddingHorizontal: Spacing.sm,
    },
    roleText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        letterSpacing: 1,
    },
    section: {
        paddingTop: Spacing.md,
    },
    sectionTitle: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        textTransform: 'uppercase',
        letterSpacing: 1,
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.sm,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    settingLabel: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
    },
    settingValue: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
    },
    fontSizeOptions: {
        flexDirection: 'row',
        gap: Spacing.xs,
    },
    fontSizeButton: {
        paddingVertical: Spacing.xxs,
        paddingHorizontal: Spacing.sm,
        borderWidth: 1,
        borderRadius: 4,
    },
    fontSizeText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
    },
    navRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    navText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
    },
    navArrow: {
        fontSize: FontSize.base,
    },
});
