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

export default function RegisterScreen() {
    const theme = useTheme();
    const router = useRouter();
    const register = useAuthStore((s) => s.register);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{
        name?: string;
        email?: string;
        password?: string;
        confirmPassword?: string;
        general?: string;
    }>({});

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!name.trim()) newErrors.name = 'Vui lòng nhập họ tên';
        if (!email.trim()) newErrors.email = 'Vui lòng nhập email';
        else if (!email.includes('@')) newErrors.email = 'Email không hợp lệ';
        if (!password.trim()) newErrors.password = 'Vui lòng nhập mật khẩu';
        else if (password.length < 6) newErrors.password = 'Mật khẩu tối thiểu 6 ký tự';
        if (password !== confirmPassword) newErrors.confirmPassword = 'Mật khẩu không khớp';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validate()) return;
        const success = await register(name, email, password);
        if (success) {
            router.replace('/(tabs)');
        } else {
            setErrors({ general: 'Email đã được sử dụng' });
        }
    };

    const clearError = (field: string) => {
        setErrors((e) => ({ ...e, [field]: undefined, general: undefined }));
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
                            Tạo tài khoản mới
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
                            label="Họ tên"
                            value={name}
                            onChangeText={(t) => { setName(t); clearError('name'); }}
                            placeholder="Nguyễn Văn A"
                            autoCapitalize="words"
                            error={errors.name}
                        />

                        <TextInput
                            label="Email"
                            value={email}
                            onChangeText={(t) => { setEmail(t); clearError('email'); }}
                            placeholder="email@example.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={errors.email}
                        />

                        <TextInput
                            label="Mật khẩu"
                            value={password}
                            onChangeText={(t) => { setPassword(t); clearError('password'); }}
                            placeholder="Tối thiểu 6 ký tự"
                            secureTextEntry
                            error={errors.password}
                        />

                        <TextInput
                            label="Xác nhận mật khẩu"
                            value={confirmPassword}
                            onChangeText={(t) => { setConfirmPassword(t); clearError('confirmPassword'); }}
                            placeholder="Nhập lại mật khẩu"
                            secureTextEntry
                            error={errors.confirmPassword}
                        />

                        <SolidButton
                            title="Tạo tài khoản"
                            onPress={handleRegister}
                            style={styles.registerButton}
                        />
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={[styles.footerText, { color: theme.muted }]}>
                            Đã có tài khoản?
                        </Text>
                        <TextButton
                            title="Đăng nhập"
                            onPress={() => router.back()}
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
    registerButton: {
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
