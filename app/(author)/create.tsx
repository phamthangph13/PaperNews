import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { TextInput, TextArea } from '../../src/components/shared/Inputs';
import { SolidButton, OutlineButton } from '../../src/components/shared/Buttons';
import { CategoryPill } from '../../src/components/shared/UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { mockCategories } from '../../src/data/categories';

export default function CreateArticleScreen() {
    const theme = useTheme();
    const router = useRouter();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [tags, setTags] = useState('');

    const handleSaveDraft = () => {
        // Mock save
        router.back();
    };

    const handleSubmit = () => {
        // Mock submit
        router.back();
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Viết bài mới" showBack />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <TextInput
                    label="Tiêu đề"
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Nhập tiêu đề bài viết..."
                    autoCapitalize="sentences"
                />

                {/* Category picker */}
                <View style={styles.categorySection}>
                    <Text style={[styles.label, { color: theme.secondary }]}>Chuyên mục</Text>
                    <View style={styles.categoryGrid}>
                        {mockCategories.map((cat) => (
                            <CategoryPill
                                key={cat.id}
                                name={cat.name}
                                isActive={selectedCategory === cat.slug}
                                onPress={() => setSelectedCategory(cat.slug)}
                            />
                        ))}
                    </View>
                </View>

                <TextArea
                    label="Nội dung"
                    value={content}
                    onChangeText={setContent}
                    placeholder="Viết nội dung bài viết..."
                    numberOfLines={15}
                />

                <TextInput
                    label="Tags (cách nhau bởi dấu phẩy)"
                    value={tags}
                    onChangeText={setTags}
                    placeholder="AI, Công nghệ, 2025"
                    autoCapitalize="words"
                />

                {/* Actions */}
                <View style={styles.actions}>
                    <SolidButton
                        title="Gửi duyệt"
                        onPress={handleSubmit}
                        disabled={!title.trim() || !content.trim() || !selectedCategory}
                    />
                    <OutlineButton
                        title="Lưu nháp"
                        onPress={handleSaveDraft}
                        style={{ marginTop: Spacing.sm }}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing['3xl'],
    },
    label: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
        marginBottom: Spacing.xs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    categorySection: {
        marginBottom: Spacing.md,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.xs,
    },
    actions: {
        marginTop: Spacing.xl,
    },
});
