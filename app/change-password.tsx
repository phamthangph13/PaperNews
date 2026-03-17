import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../src/hooks/useTheme';
import { AppHeader } from '../src/components/shared/AppHeader';
import { FontFamily, FontSize, FontWeight } from '../src/constants/typography';
import { Spacing } from '../src/constants/spacing';
import { userApi } from '../src/services/userApi';
import { useToast } from '../src/components/shared/ToastProvider';

export default function ChangePasswordScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      return toast.error('Vui lòng điền đầy đủ');
    }
    if (newPassword.length < 6) {
      return toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('Mật khẩu xác nhận không khớp');
    }

    setIsLoading(true);
    try {
      await userApi.changePassword({ currentPassword, newPassword });
      toast.success('Đã đổi mật khẩu');
      router.back();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Không thể đổi mật khẩu');
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = [styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surfaceElevated }];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <AppHeader title="Đổi mật khẩu" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.label, { color: theme.muted }]}>Mật khẩu hiện tại</Text>
        <TextInput
          style={inputStyle}
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="••••••"
          placeholderTextColor={theme.muted}
          secureTextEntry
        />

        <Text style={[styles.label, { color: theme.muted }]}>Mật khẩu mới</Text>
        <TextInput
          style={inputStyle}
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Ít nhất 6 ký tự"
          placeholderTextColor={theme.muted}
          secureTextEntry
        />

        <Text style={[styles.label, { color: theme.muted }]}>Xác nhận mật khẩu mới</Text>
        <TextInput
          style={inputStyle}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Nhập lại mật khẩu mới"
          placeholderTextColor={theme.muted}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: theme.accent }]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitText}>Đổi mật khẩu</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg },
  label: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  input: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.base,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  submitBtn: {
    borderRadius: 10,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  submitText: {
    fontFamily: FontFamily.sansMedium,
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: '#FFF',
  },
});
