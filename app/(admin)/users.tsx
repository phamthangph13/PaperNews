import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { userApi, UserListResponse } from '../../src/services/userApi';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { Avatar } from '../../src/components/shared/UIComponents';
import { TextButton } from '../../src/components/shared/Buttons';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { User } from '../../src/types/user';
import { useConfirm } from '../../src/components/shared/ConfirmDialog';
import { useToast } from '../../src/components/shared/ToastProvider';

export default function AdminUsersScreen() {
    const theme = useTheme();
    const { confirm } = useConfirm();
    const toast = useToast();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchUsers = useCallback(async () => {
        try {
            const res = await userApi.listUsers({ limit: 100 });
            setUsers(res.data.data.users);
        } catch {
            /* silent */
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleToggleBan = (user: User) => {
        const action = user.isBanned ? 'Mở khóa' : 'Khóa';
        confirm({
            title: `${action} tài khoản`,
            message: `${action} tài khoản của ${user.name}?`,
            confirmText: action,
            destructive: !user.isBanned,
            onConfirm: async () => {
                try {
                    const res = await userApi.toggleBan(user.id);
                    setUsers((prev) =>
                        prev.map((u) =>
                            u.id === user.id ? { ...u, isBanned: res.data.data.isBanned ?? !u.isBanned } : u,
                        ),
                    );
                } catch {
                    toast.error(`Không thể ${action.toLowerCase()} tài khoản`);
                }
            },
        });
    };

    const renderUser = ({ item }: { item: User }) => (
        <View style={[styles.userRow, { borderBottomColor: theme.border }]}>
            <Avatar name={item.name} size={40} />
            <View style={styles.userInfo}>
                <Text style={[styles.userName, { color: theme.text }]}>{item.name}</Text>
                <Text style={[styles.userEmail, { color: theme.muted }]}>{item.email}</Text>
            </View>
            <View style={styles.userActions}>
                <View style={[styles.roleBadge, { borderColor: theme.accent }]}>
                    <Text style={[styles.roleText, { color: theme.accent }]}>
                        {item.role.toUpperCase()}
                    </Text>
                </View>
                {item.role !== 'admin' && (
                    <TextButton
                        title={item.isBanned ? 'Mở khóa' : 'Khóa'}
                        onPress={() => handleToggleBan(item)}
                        color={item.isBanned ? theme.accent : theme.error}
                    />
                )}
            </View>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Quản lý người dùng" showBack />
                <ActivityIndicator style={{ marginTop: Spacing['3xl'] }} color={theme.accent} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Quản lý người dùng" showBack />
            <FlatList
                data={users}
                keyExtractor={(item) => item.id}
                renderItem={renderUser}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchUsers(); }} />
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    listContent: { paddingBottom: Spacing['3xl'] },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    userInfo: {
        flex: 1,
        marginLeft: Spacing.md,
    },
    userName: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.medium,
    },
    userEmail: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        marginTop: 2,
    },
    userActions: {
        alignItems: 'flex-end',
        gap: 4,
    },
    roleBadge: {
        borderWidth: 1,
        borderRadius: 4,
        paddingVertical: 2,
        paddingHorizontal: Spacing.xs,
    },
    roleText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        letterSpacing: 0.5,
    },
});
