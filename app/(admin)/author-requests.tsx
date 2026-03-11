import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { SolidButton, TextButton } from '../../src/components/shared/Buttons';
import { Avatar, EmptyState } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { AuthorRequest } from '../../src/types/user';

const mockRequests: AuthorRequest[] = [
    {
        id: '1',
        userId: '4',
        userName: 'Phạm Hồng Đào',
        userEmail: 'dao.pham@email.com',
        reason: 'Tôi muốn chia sẻ kiến thức về lập trình và công nghệ',
        status: 'pending',
        createdAt: '2025-03-09T10:00:00Z',
    },
];

export default function AuthorRequestsScreen() {
    const theme = useTheme();
    const pendingRequests = mockRequests.filter((r) => r.status === 'pending');

    const renderRequest = ({ item }: { item: AuthorRequest }) => (
        <View style={[styles.card, { borderBottomColor: theme.border }]}>
            <View style={styles.userRow}>
                <Avatar initial={item.userName.charAt(0)} size={40} />
                <View style={styles.userInfo}>
                    <Text style={[styles.userName, { color: theme.text }]}>{item.userName}</Text>
                    <Text style={[styles.userEmail, { color: theme.muted }]}>{item.userEmail}</Text>
                </View>
            </View>

            <Text style={[styles.reason, { color: theme.secondary }]}>
                "{item.reason}"
            </Text>

            <View style={styles.actions}>
                <SolidButton title="Chấp nhận" onPress={() => { }} />
                <TextButton
                    title="Từ chối"
                    onPress={() => { }}
                    color={theme.danger}
                    style={{ marginTop: Spacing.xs }}
                />
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Yêu cầu Author" showBack />

            {pendingRequests.length === 0 ? (
                <EmptyState
                    title="Không có yêu cầu"
                    message="Hiện tại không có yêu cầu trở thành Author nào"
                />
            ) : (
                <FlatList
                    data={pendingRequests}
                    keyExtractor={(item) => item.id}
                    renderItem={renderRequest}
                    contentContainerStyle={styles.listContent}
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
