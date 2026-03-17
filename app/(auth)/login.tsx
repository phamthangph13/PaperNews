import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useAuthStore } from '../../src/store/authStore';
import { TextInput } from '../../src/components/shared/Inputs';
import { SolidButton, TextButton } from '../../src/components/shared/Buttons';
import { FontFamily, FontSize, FontWeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { Layout } from '../../src/constants/layout';

export default function LoginScreen() {
    const theme = useTheme();
    const router = useRouter();
    const login = useAuthStore((s) => s.login);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!email.trim()) newErrors.email = 'Vui lòng nhập email';
        else if (!email.includes('@')) newErrors.email = 'Email không hợp lệ';
        if (!password.trim()) newErrors.password = 'Vui lòng nhập mật khẩu';
        else if (password.length < 4) newErrors.password = 'Mật khẩu tối thiểu 4 ký tự';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validate()) return;
        const success = await login(email, password);
        if (success) {
            router.replace('/(tabs)');
        } else {
            setErrors({ general: 'Email hoặc mật khẩu không đúng' });
        }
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
                            Đăng nhập để tiếp tục
                        </Text>
                    </View>

                    {/* General error */}
                    {errors.general && (
                        <View style={[styles.errorBanner, { borderColor: theme.error }]}>
                            <Text style={[styles.errorBannerText, { color: theme.error }]}>
                                {errors.general}
                            </Text>
                        </View>
                    )}

                    {/* Form */}
                    <View style={styles.form}>
                        <TextInput
                            label="Email"
                            value={email}
                            onChangeText={(t) => { setEmail(t); setErrors((e) => ({ ...e, email: undefined, general: undefined })); }}
                            placeholder="email@example.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={errors.email}
                        />

                        <TextInput
                            label="Mật khẩu"
                            value={password}
                            onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: undefined, general: undefined })); }}
                            placeholder="Nhập mật khẩu"
                            secureTextEntry
                            error={errors.password}
                        />

                        <View style={styles.forgotRow}>
                            <TextButton
                                title="Quên mật khẩu?"
                                onPress={() => router.push('/(auth)/forgot-password')}
                            />
                        </View>

                        <SolidButton
                            title="Đăng nhập"
                            onPress={handleLogin}
                            style={styles.loginButton}
                        />
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={[styles.footerText, { color: theme.muted }]}>
                            Chưa có tài khoản?
                        </Text>
                        <TextButton
                            title="Đăng ký ngay"
                            onPress={() => router.push('/(auth)/register')}
                        />
                    </View>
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

    errorBanner: {
        borderWidth: 1,
        borderRadius: 4,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        marginBottom: Spacing.lg,
    },
    errorBannerText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.medium,
        textAlign: 'center',
    },

    form: {
        marginBottom: Spacing.xl,
    },
    forgotRow: {
        alignItems: 'flex-end',
        marginBottom: Spacing.sm,
    },
    forgotButton: {
        paddingVertical: Spacing.xxs,
    },
    loginButton: {
        marginTop: Spacing.sm,
    },

    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: Spacing.xxs,
    },
    footerText: {
        fontFamily: FontFamily.sans,
        fontSize: FontSize.base,
        fontWeight: FontWeight.regular,
    },
});
