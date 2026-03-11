import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { TextButton } from '../../src/components/shared/Buttons';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { mockCategories } from '../../src/data/categories';
import { Category } from '../../src/types/category';

export default function AdminCategoriesScreen() {
    const theme = useTheme();

    const renderCategory = ({ item }: { item: Category }) => (
        <View style={[styles.categoryRow, { borderBottomColor: theme.border }]}>
            <View style={styles.categoryInfo}>
                <Text style={[styles.categoryName, { color: theme.text }]}>{item.name}</Text>
                <Text style={[styles.categoryMeta, { color: theme.muted }]}>
                    {item.articleCount} bài viết · /{item.slug}
                </Text>
            </View>
            <TextButton title="Sửa" onPress={() => { }} />
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Quản lý chuyên mục" showBack rightText="Thêm" onRightPress={() => { }} />
            <FlatList
                data={mockCategories}
                keyExtractor={(item) => item.id}
                renderItem={renderCategory}
                contentContainerStyle={styles.listContent}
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
