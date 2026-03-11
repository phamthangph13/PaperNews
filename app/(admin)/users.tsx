import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { Avatar } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { mockUsers } from '../../src/data/users';
import { User } from '../../src/types/user';

export default function AdminUsersScreen() {
    const theme = useTheme();

    const renderUser = ({ item }: { item: User }) => (
        <View style={[styles.userRow, { borderBottomColor: theme.border }]}>
            <Avatar initial={item.avatarInitial} size={40} />
            <View style={styles.userInfo}>
                <Text style={[styles.userName, { color: theme.text }]}>{item.name}</Text>
                <Text style={[styles.userEmail, { color: theme.muted }]}>{item.email}</Text>
            </View>
            <View style={[styles.roleBadge, { borderColor: theme.accent }]}>
                <Text style={[styles.roleText, { color: theme.accent }]}>
                    {item.role.toUpperCase()}
                </Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Quản lý người dùng" showBack />
            <FlatList
                data={mockUsers}
                keyExtractor={(item) => item.id}
                renderItem={renderUser}
                contentContainerStyle={styles.listContent}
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
