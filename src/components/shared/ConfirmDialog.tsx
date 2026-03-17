import React, { createContext, useContext, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

interface ConfirmOptions {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    destructive?: boolean;
    onConfirm: () => void | Promise<void>;
}

interface PromptOptions {
    title: string;
    message?: string;
    placeholder?: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: (value: string) => void | Promise<void>;
}

interface ConfirmContextType {
    confirm: (options: ConfirmOptions) => void;
    prompt: (options: PromptOptions) => void;
}

const ConfirmContext = createContext<ConfirmContextType>({
    confirm: () => {},
    prompt: () => {},
});

export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
    const theme = useTheme();
    const [visible, setVisible] = useState(false);
    const [options, setOptions] = useState<ConfirmOptions | null>(null);
    const [loading, setLoading] = useState(false);

    // Prompt state
    const [promptVisible, setPromptVisible] = useState(false);
    const [promptOptions, setPromptOptions] = useState<PromptOptions | null>(null);
    const [promptValue, setPromptValue] = useState('');

    const confirm = useCallback((opts: ConfirmOptions) => {
        setOptions(opts);
        setVisible(true);
    }, []);

    const prompt = useCallback((opts: PromptOptions) => {
        setPromptOptions(opts);
        setPromptValue('');
        setPromptVisible(true);
    }, []);

    const handleCancel = () => {
        setVisible(false);
        setOptions(null);
    };

    const handleConfirm = async () => {
        if (!options) return;
        setLoading(true);
        try {
            await options.onConfirm();
        } finally {
            setLoading(false);
            setVisible(false);
            setOptions(null);
        }
    };

    const handlePromptCancel = () => {
        setPromptVisible(false);
        setPromptOptions(null);
        setPromptValue('');
    };

    const handlePromptConfirm = async () => {
        if (!promptOptions || !promptValue.trim()) return;
        setLoading(true);
        try {
            await promptOptions.onConfirm(promptValue.trim());
        } finally {
            setLoading(false);
            setPromptVisible(false);
            setPromptOptions(null);
            setPromptValue('');
        }
    };

    const ctx: ConfirmContextType = { confirm, prompt };

    return (
        <ConfirmContext.Provider value={ctx}>
            {children}

            {/* Confirm Modal */}
            <Modal transparent visible={visible} animationType="fade" onRequestClose={handleCancel}>
                <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
                    <View style={[styles.dialog, { backgroundColor: theme.surface }]}>
                        {options && (
                            <>
                                <Text style={[styles.title, { color: theme.text }]}>
                                    {options.title}
                                </Text>
                                <Text style={[styles.message, { color: theme.secondary }]}>
                                    {options.message}
                                </Text>
                                <View style={styles.buttons}>
                                    <TouchableOpacity
                                        style={[styles.btn, styles.cancelBtn, { borderColor: theme.border }]}
                                        onPress={handleCancel}
                                        disabled={loading}
                                    >
                                        <Text style={[styles.btnText, { color: theme.secondary }]}>
                                            {options.cancelText ?? 'Hủy'}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[
                                            styles.btn,
                                            styles.confirmBtn,
                                            {
                                                backgroundColor: options.destructive
                                                    ? theme.error
                                                    : theme.accent,
                                            },
                                        ]}
                                        onPress={handleConfirm}
                                        disabled={loading}
                                    >
                                        <Text style={[styles.btnText, { color: '#FFF' }]}>
                                            {loading ? '...' : (options.confirmText ?? 'Xác nhận')}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Prompt Modal */}
            <Modal transparent visible={promptVisible} animationType="fade" onRequestClose={handlePromptCancel}>
                <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
                    <View style={[styles.dialog, { backgroundColor: theme.surface }]}>
                        {promptOptions && (
                            <>
                                <Text style={[styles.title, { color: theme.text }]}>
                                    {promptOptions.title}
                                </Text>
                                {promptOptions.message && (
                                    <Text style={[styles.message, { color: theme.secondary }]}>
                                        {promptOptions.message}
                                    </Text>
                                )}
                                <View style={[styles.inputWrap, { borderColor: theme.border, backgroundColor: theme.bg }]}>
                                    {/* Using a basic TextInput-like approach */}
                                    <PromptInput
                                        value={promptValue}
                                        onChange={setPromptValue}
                                        placeholder={promptOptions.placeholder ?? 'Nhập tại đây...'}
                                        placeholderColor={theme.muted}
                                        textColor={theme.text}
                                    />
                                </View>
                                <View style={styles.buttons}>
                                    <TouchableOpacity
                                        style={[styles.btn, styles.cancelBtn, { borderColor: theme.border }]}
                                        onPress={handlePromptCancel}
                                        disabled={loading}
                                    >
                                        <Text style={[styles.btnText, { color: theme.secondary }]}>
                                            {promptOptions.cancelText ?? 'Hủy'}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.btn, styles.confirmBtn, { backgroundColor: theme.accent }]}
                                        onPress={handlePromptConfirm}
                                        disabled={loading || !promptValue.trim()}
                                    >
                                        <Text style={[styles.btnText, { color: '#FFF' }]}>
                                            {loading ? '...' : (promptOptions.confirmText ?? 'Thêm')}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </ConfirmContext.Provider>
    );
}

// Separate TextInput component to avoid import issues
function PromptInput({
    value,
    onChange,
    placeholder,
    placeholderColor,
    textColor,
}: {
    value: string;
    onChange: (v: string) => void;
    placeholder: string;
    placeholderColor: string;
    textColor: string;
}) {
    const { TextInput } = require('react-native');
    return (
        <TextInput
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor={placeholderColor}
            style={[styles.input, { color: textColor }]}
            autoFocus
        />
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    dialog: {
        width: '100%',
        maxWidth: 360,
        borderRadius: 16,
        padding: Spacing.xl,
        ...Platform.select({
            web: {
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            } as any,
            default: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.2,
                shadowRadius: 16,
                elevation: 12,
            },
        }),
    },
    title: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold as any,
        marginBottom: Spacing.sm,
    },
    message: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        lineHeight: FontSize.sm * 1.6,
        marginBottom: Spacing.xl,
    },
    buttons: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    btn: {
        flex: 1,
        paddingVertical: Spacing.md,
        borderRadius: 10,
        alignItems: 'center',
    },
    cancelBtn: {
        borderWidth: 1,
    },
    confirmBtn: {},
    btnText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold as any,
    },
    inputWrap: {
        borderWidth: 1,
        borderRadius: 10,
        marginBottom: Spacing.xl,
        overflow: 'hidden',
    },
    input: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
    },
});
