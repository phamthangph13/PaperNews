import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, ScrollView, ActivityIndicator,
    TextInput as RNTextInput, TouchableOpacity, Pressable, FlatList,
    Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { categoryApi } from '../../src/services/categoryApi';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { TextInput } from '../../src/components/shared/Inputs';
import { SolidButton, OutlineButton } from '../../src/components/shared/Buttons';
import { Divider } from '../../src/components/shared/UIComponents';
import { Icon, IconName } from '../../src/components/shared/Icon';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Category } from '../../src/types/article';
import { useToast } from '../../src/components/shared/ToastProvider';

// ─── Toolbar ────────────────────────────────────────────────

interface ToolBtn {
    icon: IconName;
    label: string;
    markdown: string;
    wrap?: boolean; // wrap selected text
}

const TOOLBAR_ITEMS: ToolBtn[] = [
    { icon: 'text-outline', label: 'H1', markdown: '# ', },
    { icon: 'text-outline', label: 'H2', markdown: '## ', },
    { icon: 'text-outline', label: 'H3', markdown: '### ', },
    { icon: 'code-slash-outline', label: 'Bold', markdown: '**', wrap: true },
    { icon: 'italic-outline' as IconName, label: 'Italic', markdown: '*', wrap: true },
    { icon: 'list-outline', label: 'List', markdown: '- ' },
    { icon: 'reorder-four-outline', label: 'OList', markdown: '1. ' },
    { icon: 'chatbox-outline', label: 'Quote', markdown: '> ' },
    { icon: 'code-outline', label: 'Code', markdown: '```\n', wrap: true },
    { icon: 'link-outline', label: 'Link', markdown: '[text](url)' },
    { icon: 'remove-outline', label: 'Line', markdown: '\n---\n' },
];

// ─── Simple Markdown Preview ────────────────────────────────

function MarkdownPreview({ content, theme }: { content: string; theme: any }) {
    const lines = content.split('\n');

    const renderLine = (line: string, idx: number) => {
        // Headings
        if (line.startsWith('### '))
            return <Text key={idx} style={[previewStyles.h3, { color: theme.text }]}>{line.slice(4)}</Text>;
        if (line.startsWith('## '))
            return <Text key={idx} style={[previewStyles.h2, { color: theme.text }]}>{line.slice(3)}</Text>;
        if (line.startsWith('# '))
            return <Text key={idx} style={[previewStyles.h1, { color: theme.text }]}>{line.slice(2)}</Text>;

        // Horizontal rule
        if (line.trim() === '---')
            return <View key={idx} style={[previewStyles.hr, { backgroundColor: theme.border }]} />;

        // Blockquote
        if (line.startsWith('> '))
            return (
                <View key={idx} style={[previewStyles.quote, { borderLeftColor: theme.accent }]}>
                    <Text style={[previewStyles.quoteText, { color: theme.secondary }]}>
                        {line.slice(2)}
                    </Text>
                </View>
            );

        // Unordered list
        if (line.startsWith('- '))
            return (
                <View key={idx} style={previewStyles.listRow}>
                    <Text style={[previewStyles.bullet, { color: theme.accent }]}>•</Text>
                    <Text style={[previewStyles.body, { color: theme.text }]}>{renderInline(line.slice(2), theme)}</Text>
                </View>
            );

        // Ordered list
        const olMatch = line.match(/^(\d+)\.\s(.*)/);
        if (olMatch)
            return (
                <View key={idx} style={previewStyles.listRow}>
                    <Text style={[previewStyles.olNum, { color: theme.accent }]}>{olMatch[1]}.</Text>
                    <Text style={[previewStyles.body, { color: theme.text }]}>{renderInline(olMatch[2], theme)}</Text>
                </View>
            );

        // Empty line
        if (line.trim() === '') return <View key={idx} style={{ height: 8 }} />;

        // Normal paragraph
        return <Text key={idx} style={[previewStyles.body, { color: theme.text }]}>{renderInline(line, theme)}</Text>;
    };

    return <View style={previewStyles.container}>{lines.map(renderLine)}</View>;
}

function renderInline(text: string, theme: any) {
    // Bold
    const parts = text.split(/\*\*(.*?)\*\*/g);
    if (parts.length > 1) {
        return (
            <Text>
                {parts.map((part, i) =>
                    i % 2 === 1 ? (
                        <Text key={i} style={{ fontWeight: '700' }}>{part}</Text>
                    ) : (
                        <Text key={i}>{part}</Text>
                    )
                )}
            </Text>
        );
    }
    // Italic
    const italicParts = text.split(/\*(.*?)\*/g);
    if (italicParts.length > 1) {
        return (
            <Text>
                {italicParts.map((part, i) =>
                    i % 2 === 1 ? (
                        <Text key={i} style={{ fontStyle: 'italic' }}>{part}</Text>
                    ) : (
                        <Text key={i}>{part}</Text>
                    )
                )}
            </Text>
        );
    }
    return text;
}

const previewStyles = StyleSheet.create({
    container: { paddingVertical: Spacing.sm },
    h1: { fontFamily: FontFamily.serif, fontSize: 26, fontWeight: '700' as any, marginBottom: 8 },
    h2: { fontFamily: FontFamily.serif, fontSize: 22, fontWeight: '700' as any, marginBottom: 6 },
    h3: { fontFamily: FontFamily.serif, fontSize: 18, fontWeight: '600' as any, marginBottom: 4 },
    body: { fontFamily: FontFamily.sans, fontSize: FontSize.base, lineHeight: 24, marginBottom: 4 },
    hr: { height: 1, marginVertical: 12 },
    quote: { borderLeftWidth: 3, paddingLeft: 12, marginVertical: 6 },
    quoteText: { fontFamily: FontFamily.sans, fontSize: FontSize.base, fontStyle: 'italic' },
    listRow: { flexDirection: 'row', marginBottom: 4, paddingLeft: 4 },
    bullet: { fontSize: 18, marginRight: 8, lineHeight: 24 },
    olNum: { fontFamily: FontFamily.sansMedium, fontSize: FontSize.base, marginRight: 8, lineHeight: 24 },
});

// ─── Main Screen ────────────────────────────────────────────

export default function CreateArticleScreen() {
    const theme = useTheme();
    const router = useRouter();
    const toast = useToast();
    const createArticle = useArticleStore((s) => s.createArticle);
    const contentRef = useRef<RNTextInput>(null);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [categoryText, setCategoryText] = useState('');
    const [tags, setTags] = useState('');
    const [categories, setCategories] = useState<Category[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [previewMode, setPreviewMode] = useState(false);
    const [metaExpanded, setMetaExpanded] = useState(true);
    const [coverUri, setCoverUri] = useState<string | null>(null);

    useEffect(() => {
        categoryApi.list().then((res) => {
            setCategories(res.data.data);
        }).catch(() => {});
    }, []);

    // Filter suggestions based on input
    const suggestions = categoryText.trim()
        ? categories.filter((c) =>
              c.name.toLowerCase().includes(categoryText.trim().toLowerCase())
          )
        : [];

    // Word / char count
    const charCount = content.length;
    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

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

    const insertMarkdown = (btn: ToolBtn) => {
        if (btn.wrap) {
            // Wrap: insert before and after cursor or at end
            setContent((prev) => prev + btn.markdown + 'text' + btn.markdown);
        } else {
            setContent((prev) => prev + btn.markdown);
        }
        // Re-focus
        setTimeout(() => contentRef.current?.focus(), 100);
    };

    const buildFormData = (status: 'draft' | 'pending') => {
        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('content', content.trim());
        formData.append('status', status);
        // Send category name string — backend will find-or-create
        if (categoryText.trim()) {
            formData.append('categoryName', categoryText.trim());
        }
        if (tags.trim()) {
            tags.split(',').map((t) => t.trim()).filter(Boolean).forEach((t) => {
                formData.append('tags', t);
            });
        }
        if (coverUri) {
            const filename = coverUri.split('/').pop() || 'cover.jpg';
            formData.append('coverImage', {
                uri: coverUri,
                name: filename,
                type: 'image/jpeg',
            } as any);
        }
        return formData;
    };

    const handleSaveDraft = async () => {
        if (!title.trim()) return;
        setSubmitting(true);
        const result = await createArticle(buildFormData('draft'));
        setSubmitting(false);
        if (result) {
            toast.success('Đã lưu bản nháp');
            router.back();
        } else {
            toast.error('Không thể lưu bản nháp');
        }
    };

    const handleSubmit = async () => {
        if (!title.trim() || !content.trim() || !categoryText.trim()) return;
        setSubmitting(true);
        const result = await createArticle(buildFormData('pending'));
        setSubmitting(false);
        if (result) {
            toast.success('Bài viết đã được gửi duyệt');
            router.back();
        } else {
            toast.error('Không thể gửi bài viết');
        }
    };

    const selectSuggestion = (name: string) => {
        setCategoryText(name);
        setShowSuggestions(false);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
            <AppHeader title="Viết bài mới" showBack />

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {/* Title */}
                <TextInput
                    label="Tiêu đề"
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Nhập tiêu đề bài viết..."
                    autoCapitalize="sentences"
                />

                {/* ─── Cover Image Picker ─── */}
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

                {/* ─── Toolbar ─── */}
                <View style={[styles.toolbarContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.toolbarScroll}
                    >
                        {TOOLBAR_ITEMS.map((btn, idx) => (
                            <TouchableOpacity
                                key={idx}
                                style={[styles.toolBtn, { backgroundColor: theme.surfaceElevated }]}
                                onPress={() => insertMarkdown(btn)}
                                activeOpacity={0.7}
                            >
                                {['H1', 'H2', 'H3'].includes(btn.label) ? (
                                    <Text style={[styles.toolBtnText, { color: theme.text }]}>{btn.label}</Text>
                                ) : (
                                    <Icon name={btn.icon} size={16} color={theme.text} />
                                )}
                            </TouchableOpacity>
                        ))}

                        {/* Preview toggle */}
                        <TouchableOpacity
                            style={[
                                styles.toolBtn,
                                {
                                    backgroundColor: previewMode ? theme.accent : theme.surfaceElevated,
                                    marginLeft: Spacing.sm,
                                },
                            ]}
                            onPress={() => setPreviewMode(!previewMode)}
                            activeOpacity={0.7}
                        >
                            <Icon
                                name={previewMode ? 'create-outline' : 'eye-outline'}
                                size={16}
                                color={previewMode ? '#FFF' : theme.text}
                            />
                        </TouchableOpacity>
                    </ScrollView>
                </View>

                {/* ─── Content area ─── */}
                <View style={[styles.editorCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    {previewMode ? (
                        <View style={styles.previewArea}>
                            {content.trim() ? (
                                <MarkdownPreview content={content} theme={theme} />
                            ) : (
                                <Text style={[styles.emptyPreview, { color: theme.muted }]}>
                                    Chưa có nội dung để xem trước
                                </Text>
                            )}
                        </View>
                    ) : (
                        <RNTextInput
                            ref={contentRef}
                            value={content}
                            onChangeText={setContent}
                            placeholder="Viết nội dung bài viết... (hỗ trợ Markdown)"
                            placeholderTextColor={theme.muted}
                            multiline
                            style={[styles.editor, { color: theme.text }]}
                            textAlignVertical="top"
                        />
                    )}
                </View>

                {/* Word count footer */}
                <View style={styles.countRow}>
                    <Text style={[styles.countText, { color: theme.muted }]}>
                        {wordCount} từ · {charCount} ký tự
                    </Text>
                    <Text style={[styles.countText, { color: previewMode ? theme.accent : theme.muted }]}>
                        {previewMode ? '📖 Xem trước' : '✏️ Chỉnh sửa'}
                    </Text>
                </View>

                {/* ─── Collapsible metadata ─── */}
                <Pressable
                    style={[styles.metaHeader, { borderColor: theme.border }]}
                    onPress={() => setMetaExpanded(!metaExpanded)}
                >
                    <Text style={[styles.metaHeaderText, { color: theme.text }]}>
                        Thông tin bài viết
                    </Text>
                    <Icon
                        name={metaExpanded ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={theme.muted}
                    />
                </Pressable>

                {metaExpanded && (
                    <View style={[styles.metaBody, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        {/* Category autocomplete input */}
                        <Text style={[styles.label, { color: theme.secondary }]}>Chuyên mục</Text>
                        <View style={{ position: 'relative', zIndex: 10 }}>
                            <View style={[styles.categoryInputRow, { borderColor: theme.border, backgroundColor: theme.surfaceElevated }]}>
                                <Icon name="folder-outline" size={18} color={theme.muted} />
                                <RNTextInput
                                    value={categoryText}
                                    onChangeText={(text) => {
                                        setCategoryText(text);
                                        setShowSuggestions(true);
                                    }}
                                    onFocus={() => setShowSuggestions(true)}
                                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                    placeholder="Nhập tên chuyên mục (mới hoặc có sẵn)..."
                                    placeholderTextColor={theme.muted}
                                    style={[styles.categoryInput, { color: theme.text }]}
                                    autoCapitalize="words"
                                />
                                {categoryText.length > 0 && (
                                    <TouchableOpacity onPress={() => { setCategoryText(''); setShowSuggestions(false); }}>
                                        <Icon name="close-circle" size={18} color={theme.muted} />
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* Suggestions dropdown */}
                            {showSuggestions && suggestions.length > 0 && (
                                <View style={[styles.suggestionsDropdown, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                    {suggestions.slice(0, 6).map((cat) => (
                                        <TouchableOpacity
                                            key={cat.id}
                                            style={[styles.suggestionItem, { borderBottomColor: theme.border }]}
                                            onPress={() => selectSuggestion(cat.name)}
                                            activeOpacity={0.7}
                                        >
                                            <Icon name="pricetag-outline" size={14} color={theme.accent} />
                                            <Text style={[styles.suggestionText, { color: theme.text }]}>
                                                {cat.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}

                            {/* Hint for new category */}
                            {categoryText.trim().length > 0 && suggestions.length === 0 && showSuggestions && (
                                <View style={[styles.newCategoryHint, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                    <Icon name="add-circle-outline" size={14} color={theme.accent} />
                                    <Text style={[styles.hintText, { color: theme.secondary }]}>
                                        Sẽ tạo chuyên mục mới: <Text style={{ fontWeight: '600', color: theme.accent }}>"{categoryText.trim()}"</Text>
                                    </Text>
                                </View>
                            )}
                        </View>

                        <View style={{ height: Spacing.md }} />

                        {/* Tags */}
                        <TextInput
                            label="Tags (cách nhau bởi dấu phẩy)"
                            value={tags}
                            onChangeText={setTags}
                            placeholder="AI, Công nghệ, 2025"
                            autoCapitalize="words"
                        />
                    </View>
                )}

                {/* ─── Actions ─── */}
                <View style={styles.actions}>
                    <SolidButton
                        title={submitting ? 'Đang gửi...' : 'Gửi duyệt'}
                        onPress={handleSubmit}
                        disabled={!title.trim() || !content.trim() || !categoryText.trim() || submitting}
                    />
                    <OutlineButton
                        title={submitting ? 'Đang lưu...' : 'Lưu nháp'}
                        onPress={handleSaveDraft}
                        disabled={!title.trim() || submitting}
                        style={{ marginTop: Spacing.sm }}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// ─── Styles ────────────────────────────────────────────────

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
    /* Toolbar */
    toolbarContainer: {
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: Spacing.xs,
    },
    toolbarScroll: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.xs,
        paddingVertical: Spacing.xs,
        gap: 4,
    },
    toolBtn: {
        width: 34,
        height: 34,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    toolBtnText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: 12,
        fontWeight: FontWeight.bold,
    },
    /* Editor */
    editorCard: {
        borderRadius: 12,
        borderWidth: 1,
        minHeight: 260,
    },
    editor: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        lineHeight: 24,
        padding: Spacing.md,
        minHeight: 260,
    },
    previewArea: {
        padding: Spacing.md,
        minHeight: 260,
    },
    emptyPreview: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontStyle: 'italic',
        paddingTop: Spacing.xl,
        textAlign: 'center',
    },
    /* Count */
    countRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.xs,
        paddingVertical: Spacing.xs,
    },
    countText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xxs,
    },
    /* Meta */
    metaHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        paddingVertical: Spacing.md,
        marginTop: Spacing.sm,
    },
    metaHeaderText: {
        fontFamily: FontFamily.sansMedium,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
    },
    metaBody: {
        borderRadius: 12,
        borderWidth: 1,
        padding: Spacing.md,
        marginTop: Spacing.sm,
    },
    label: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
        marginBottom: Spacing.xs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.xs,
    },
    /* Category autocomplete */
    categoryInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        gap: 8,
    },
    categoryInput: {
        flex: 1,
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        paddingVertical: 4,
    },
    suggestionsDropdown: {
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        borderWidth: 1,
        borderRadius: 10,
        marginTop: 4,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.sm,
        gap: 8,
        borderBottomWidth: 0.5,
    },
    suggestionText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
    },
    newCategoryHint: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.sm,
        borderWidth: 1,
        borderRadius: 10,
        borderStyle: 'dashed',
        marginTop: 4,
        gap: 8,
    },
    hintText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.xs,
        flex: 1,
    },
    actions: {
        marginTop: Spacing.xl,
    },
});
