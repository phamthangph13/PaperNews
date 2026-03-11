import React, { useState } from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../src/hooks/useTheme';
import { useArticleStore } from '../../../src/store/articleStore';
import { AppHeader } from '../../../src/components/shared/AppHeader';
import { TextInput, TextArea } from '../../../src/components/shared/Inputs';
import { SolidButton, OutlineButton } from '../../../src/components/shared/Buttons';
import { Spacing } from '../../../src/constants/spacing';

export default function EditArticleScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const getArticleById = useArticleStore((s) => s.getArticleById);

    const article = getArticleById(id || '');
    const [title, setTitle] = useState(article?.title || '');
    const [content, setContent] = useState(article?.content || '');
    const [tags, setTags] = useState(article?.tags.join(', ') || '');

    if (!article) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Không tìm thấy" showBack />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Chỉnh sửa" showBack />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <TextInput
                    label="Tiêu đề"
                    value={title}
                    onChangeText={setTitle}
                    autoCapitalize="sentences"
                />

                <TextArea
                    label="Nội dung"
                    value={content}
                    onChangeText={setContent}
                    numberOfLines={15}
                />

                <TextInput
                    label="Tags"
                    value={tags}
                    onChangeText={setTags}
                    autoCapitalize="words"
                />

                <SolidButton
                    title="Cập nhật"
                    onPress={() => router.back()}
                    style={{ marginTop: Spacing.xl }}
                />
                <OutlineButton
                    title="Hủy"
                    onPress={() => router.back()}
                    style={{ marginTop: Spacing.sm }}
                />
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
});
