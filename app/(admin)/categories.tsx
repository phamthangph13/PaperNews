import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { categoryApi } from '../../src/services/categoryApi';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { TextButton } from '../../src/components/shared/Buttons';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Category } from '../../src/types/article';
import { useConfirm } from '../../src/components/shared/ConfirmDialog';
import { useToast } from '../../src/components/shared/ToastProvider';

export default function AdminCategoriesScreen() {
    const theme = useTheme();
    const { confirm, prompt } = useConfirm();
    const toast = useToast();
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchCategories = useCallback(async () => {
        try {
            const res = await categoryApi.list();
            setCategories(res.data.data);
        } catch {
            /* silent */
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleAdd = () => {
        prompt({
            title: 'Thêm chuyên mục',
            message: 'Nhập tên chuyên mục',
            placeholder: 'Tên chuyên mục...',
            confirmText: 'Thêm',
            onConfirm: async (name) => {
                try {
                    const res = await categoryApi.create(name);
                    setCategories((prev) => [...prev, res.data.data]);
                } catch {
                    toast.error('Không thể thêm chuyên mục');
                }
            },
        });
    };

    const handleDelete = (id: string, name: string) => {
        confirm({
            title: 'Xóa chuyên mục',
            message: `Xóa "${name}"?`,
            confirmText: 'Xóa',
            destructive: true,
            onConfirm: async () => {
                try {
                    await categoryApi.delete(id);
                    setCategories((prev) => prev.filter((c) => c.id !== id));
                } catch {
                    toast.error('Không thể xóa chuyên mục');
                }
            },
        });
    };

    const renderCategory = ({ item }: { item: Category }) => (
        <View style={[styles.categoryRow, { borderBottomColor: theme.border }]}>
            <View style={styles.categoryInfo}>
                <Text style={[styles.categoryName, { color: theme.text }]}>{item.name}</Text>
                <Text style={[styles.categoryMeta, { color: theme.muted }]}>
                    {item.articleCount ?? 0} bài viết · /{item.slug}
                </Text>
            </View>
            <TextButton title="Xóa" onPress={() => handleDelete(item.id, item.name)} color={theme.error} />
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Quản lý chuyên mục" showBack />
                <ActivityIndicator style={{ marginTop: Spacing['3xl'] }} color={theme.accent} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Quản lý chuyên mục" showBack rightText="Thêm" onRightPress={handleAdd} />
            <FlatList
                data={categories}
                keyExtractor={(item) => item.id}
                renderItem={renderCategory}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchCategories(); }} />
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    listContent: { paddingBottom: Spacing['3xl'] },
    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    categoryInfo: {
        flex: 1,
        marginRight: Spacing.md,
    },
    categoryName: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.base,
        fontWeight: FontWeight.medium,
    },
    categoryMeta: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        marginTop: 2,
    },
});
