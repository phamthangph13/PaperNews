import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { TextInput } from '../../src/components/shared/Inputs';
import { SolidButton, TextButton } from '../../src/components/shared/Buttons';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Layout } from '../../src/constants/layout';

export default function ForgotPasswordScreen() {
    const theme = useTheme();
    const router = useRouter();

    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    const handleSend = () => {
        if (!email.trim()) {
            setError('Vui lòng nhập email');
            return;
        }
        if (!email.includes('@')) {
            setError('Email không hợp lệ');
            return;
        }
        setError('');
        setSent(true);
    };

    return (
        <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={[styles.brand, { color: theme.text }]}>PaperNews</Text>
                        <View style={[styles.accentBar, { backgroundColor: theme.accent }]} />
                        <Text style={[styles.subtitle, { color: theme.secondary }]}>
                            Đặt lại mật khẩu
                        </Text>
                    </View>

                    {sent ? (
                        /* Success state */
                        <View style={styles.successContainer}>
                            <Text style={[styles.successTitle, { color: theme.success }]}>
                                Đã gửi email
                            </Text>
                            <Text style={[styles.successMessage, { color: theme.secondary }]}>
                                Chúng tôi đã gửi link đặt lại mật khẩu đến{' '}
                                <Text style={{ fontWeight: FontWeight.semibold, color: theme.text }}>
                                    {email}
                                </Text>
                                . Vui lòng kiểm tra hộp thư.
                            </Text>

                            <SolidButton
                                title="Quay lại đăng nhập"
                                onPress={() => router.back()}
                                style={styles.backButton}
                            />
                        </View>
                    ) : (
                        /* Form state */
                        <>
                            <Text style={[styles.description, { color: theme.secondary }]}>
                                Nhập email đã đăng ký. Chúng tôi sẽ gửi link để bạn đặt lại mật khẩu.
                            </Text>

                            <View style={styles.form}>
                                <TextInput
                                    label="Email"
                                    value={email}
                                    onChangeText={(t) => { setEmail(t); setError(''); }}
                                    placeholder="email@example.com"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    error={error}
                                />

                                <SolidButton
                                    title="Gửi link đặt lại"
                                    onPress={handleSend}
                                    style={styles.sendButton}
                                />
                            </View>

                            <View style={styles.footer}>
                                <TextButton
                                    title="Quay lại đăng nhập"
                                    onPress={() => router.back()}
                                />
                            </View>
                        </>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1 },
    flex: { flex: 1 },
    scroll: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: Layout.contentPadding,
        paddingVertical: Spacing['3xl'],
    },

    header: {
        alignItems: 'center',
        marginBottom: Spacing['2xl'],
    },
    brand: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize['3xl'],
        fontWeight: FontWeight.bold,
        letterSpacing: -0.5,
    },
    accentBar: {
        width: 32,
        height: 3,
        borderRadius: 2,
        marginTop: Spacing.sm,
        marginBottom: Spacing.md,
    },
    subtitle: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.regular,
    },

    description: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        lineHeight: 22,
        textAlign: 'center',
        marginBottom: Spacing.xl,
    },

    form: {
        marginBottom: Spacing.xl,
    },
    sendButton: {
        marginTop: Spacing.sm,
    },

    footer: {
        alignItems: 'center',
    },

    successContainer: {
        alignItems: 'center',
    },
    successTitle: {
        fontFamily: FontFamily.serif,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        marginBottom: Spacing.sm,
    },
    successMessage: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        lineHeight: 22,
        textAlign: 'center',
        marginBottom: Spacing['2xl'],
    },
    backButton: {
        width: '100%',
    },
});
