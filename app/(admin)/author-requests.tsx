import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { authorRequestApi } from '../../src/services/authorRequestApi';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { SolidButton, TextButton } from '../../src/components/shared/Buttons';
import { Avatar, EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { AuthorRequest } from '../../src/types/user';
import { useConfirm } from '../../src/components/shared/ConfirmDialog';
import { useToast } from '../../src/components/shared/ToastProvider';

export default function AuthorRequestsScreen() {
    const theme = useTheme();
    const { confirm } = useConfirm();
    const toast = useToast();
    const [requests, setRequests] = useState<AuthorRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchRequests = useCallback(async () => {
        try {
            const res = await authorRequestApi.list({ status: 'pending' });
            setRequests(res.data.data.requests);
        } catch {
            /* silent */
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleAction = (id: string, action: 'approved' | 'rejected') => {
        const label = action === 'approved' ? 'Chấp nhận' : 'Từ chối';
        confirm({
            title: label,
            message: `Bạn có chắc muốn ${label.toLowerCase()} yêu cầu này?`,
            confirmText: label,
            destructive: action === 'rejected',
            onConfirm: async () => {
                try {
                    await authorRequestApi.handle(id, action);
                    setRequests((prev) => prev.filter((r) => r.id !== id));
                } catch {
                    toast.error(`Không thể ${label.toLowerCase()} yêu cầu`);
                }
            },
        });
    };

    const renderRequest = ({ item }: { item: AuthorRequest }) => (
        <View style={[styles.card, { borderBottomColor: theme.border }]}>
            <View style={styles.userRow}>
                <Avatar name={item.user.name} size={40} />
                <View style={styles.userInfo}>
                    <Text style={[styles.userName, { color: theme.text }]}>{item.user.name}</Text>
                    <Text style={[styles.userEmail, { color: theme.muted }]}>{item.user.email}</Text>
                </View>
            </View>

            <Text style={[styles.reason, { color: theme.secondary }]}>
                "{item.reason}"
            </Text>

            <View style={styles.actions}>
                <SolidButton title="Chấp nhận" onPress={() => handleAction(item.id, 'approved')} />
                <TextButton
                    title="Từ chối"
                    onPress={() => handleAction(item.id, 'rejected')}
                    color={theme.error}
                    style={{ marginTop: Spacing.xs }}
                />
            </View>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Yêu cầu Author" showBack />
                <ActivityIndicator style={{ marginTop: Spacing['3xl'] }} color={theme.accent} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Yêu cầu Author" showBack />

            {requests.length === 0 ? (
                <EmptyState
                    title="Không có yêu cầu"
                    message="Hiện tại không có yêu cầu trở thành Author nào"
                />
            ) : (
                <FlatList
                    data={requests}
                    keyExtractor={(item) => item.id}
                    renderItem={renderRequest}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchRequests(); }} />
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    listContent: { paddingBottom: Spacing['3xl'] },
    card: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.lg,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    userInfo: {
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
    reason: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontStyle: 'italic',
        lineHeight: 20,
        marginBottom: Spacing.md,
    },
    actions: {},
});
