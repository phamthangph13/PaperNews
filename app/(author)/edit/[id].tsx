import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../src/hooks/useTheme';
import { useArticleStore } from '../../../src/store/articleStore';
import { categoryApi } from '../../../src/services/categoryApi';
import { AppHeader } from '../../../src/components/shared/AppHeader';
import { TextInput } from '../../../src/components/shared/Inputs';
import { SolidButton, OutlineButton } from '../../../src/components/shared/Buttons';
import { CategoryPill } from '../../../src/components/shared/UIComponents';
import { Icon } from '../../../src/components/shared/Icon';
import { FontFamily, FontSize, FontWeight } from '../../../src/constants/typography';
import { Spacing } from '../../../src/constants/spacing';
import { Category } from '../../../src/types/article';
import { useToast } from '../../../src/components/shared/ToastProvider';

export default function EditArticleScreen() {
    const theme = useTheme();
    const router = useRouter();
    const toast = useToast();
    const { id } = useLocalSearchParams<{ id: string }>();
    const fetchArticleById = useArticleStore((s) => s.fetchArticleById);
    const updateArticle = useArticleStore((s) => s.updateArticle);
    const article = useArticleStore((s) => s.currentArticle);
    const isLoading = useArticleStore((s) => s.isLoading);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [tags, setTags] = useState('');
    const [categories, setCategories] = useState<Category[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [coverUri, setCoverUri] = useState<string | null>(null);

    // Load article and categories
    useEffect(() => {
        const load = async () => {
            const [art] = await Promise.all([
                id ? fetchArticleById(id) : Promise.resolve(null),
                categoryApi.list().then((r) => setCategories(r.data.data)).catch(() => {}),
            ]);
            if (art) {
                setTitle(art.title || '');
                setContent(art.content || '');
                setSelectedCategory(typeof art.category === 'object' ? (art.category as any)._id || (art.category as any).id : art.category || '');
                setTags(Array.isArray(art.tags) ? art.tags.join(', ') : '');
                if (art.coverImage) setCoverUri(art.coverImage);
            }
            setLoaded(true);
        };
        load();
    }, [id]);

    const pickCoverImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
            setCoverUri(result.assets[0].uri);
        }
    };

    const handleUpdate = async () => {
        if (!title.trim() || !content.trim() || !id) return;
        setSubmitting(true);
        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('content', content.trim());
        if (selectedCategory) formData.append('category', selectedCategory);
        if (tags.trim()) {
            tags.split(',').map((t) => t.trim()).filter(Boolean).forEach((t) => {
                formData.append('tags', t);
            });
        }
        // Attach cover image only if it's a local file (not an existing URL)
        if (coverUri && !coverUri.startsWith('http')) {
            const filename = coverUri.split('/').pop() || 'cover.jpg';
            formData.append('coverImage', {
                uri: coverUri,
                name: filename,
                type: 'image/jpeg',
            } as any);
        }
        const result = await updateArticle(id, formData);
        setSubmitting(false);
        if (result) {
            toast.success('Bài viết đã được cập nhật');
            router.back();
        } else {
            toast.error('Không thể cập nhật bài viết');
        }
    };

    if (!loaded || (isLoading && !submitting)) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
                <AppHeader title="Chỉnh sửa" showBack />
                <ActivityIndicator style={{ marginTop: Spacing['3xl'] }} color={theme.accent} />
            </SafeAreaView>
        );
    }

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

                {/* Cover image picker */}
                <TouchableOpacity
                    style={[styles.coverPicker, { borderColor: theme.border, backgroundColor: theme.card }]}
                    onPress={pickCoverImage}
                    activeOpacity={0.7}
                >
                    {coverUri ? (
                        <Image source={{ uri: coverUri }} style={styles.coverPreview} />
                    ) : (
                        <View style={styles.coverPlaceholder}>
                            <Icon name="image-outline" size={32} color={theme.muted} />
                            <Text style={[styles.coverPlaceholderText, { color: theme.muted }]}>
                                Chọn ảnh bìa (16:9)
                            </Text>
                        </View>
                    )}
                    {coverUri && (
                        <View style={[styles.coverOverlay, { backgroundColor: 'rgba(0,0,0,0.45)' }]}>
                            <Icon name="camera-outline" size={20} color="#FFF" />
                            <Text style={styles.coverOverlayText}>Đổi ảnh bìa</Text>
                        </View>
                    )}
                </TouchableOpacity>

                {/* Category picker */}
                <View style={styles.categorySection}>
                    <Text style={[styles.label, { color: theme.secondary }]}>Chuyên mục</Text>
                    {categories.length === 0 ? (
                        <ActivityIndicator size="small" color={theme.accent} />
                    ) : (
                        <View style={styles.categoryGrid}>
                            {categories.map((cat) => (
                                <CategoryPill
                                    key={cat.id}
                                    label={cat.name}
                                    active={selectedCategory === cat.id}
                                    onPress={() => setSelectedCategory(cat.id)}
                                />
                            ))}
                        </View>
                    )}
                </View>

                <TextInput
                    label="Nội dung"
                    value={content}
                    onChangeText={setContent}
                    multiline
                    numberOfLines={15}
                    style={{ minHeight: 200, textAlignVertical: 'top' }}
                />

                <TextInput
                    label="Tags (cách nhau bởi dấu phẩy)"
                    value={tags}
                    onChangeText={setTags}
                    autoCapitalize="words"
                />

                <SolidButton
                    title={submitting ? 'Đang cập nhật...' : 'Cập nhật'}
                    onPress={handleUpdate}
                    disabled={!title.trim() || !content.trim() || submitting}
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
    /* Cover image */
    coverPicker: {
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: Spacing.md,
        height: 180,
    },
    coverPreview: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    coverPlaceholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    coverPlaceholderText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
    },
    coverOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        gap: 6,
    },
    coverOverlayText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.xs,
        color: '#FFF',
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
});
