import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../src/hooks/useTheme';
import { useAuthStore } from '../src/store/authStore';
import { AppHeader } from '../src/components/shared/AppHeader';
import { FontFamily, FontSize, FontWeight } from '../src/constants/typography';
import { Spacing } from '../src/constants/spacing';
import { useToast } from '../src/components/shared/ToastProvider';

export default function EditProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return toast.error('Tên không được để trống');
    setIsLoading(true);
    try {
      const ok = await updateProfile({ name: name.trim(), bio: bio.trim() });
      if (ok) {
        toast.success('Đã cập nhật hồ sơ');
        router.back();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Không thể cập nhật');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <AppHeader title="Chỉnh sửa hồ sơ" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.label, { color: theme.muted }]}>Tên hiển thị</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surfaceElevated }]}
          value={name}
          onChangeText={setName}
          placeholder="Nhập tên"
          placeholderTextColor={theme.muted}
        />

        <Text style={[styles.label, { color: theme.muted }]}>Giới thiệu</Text>
        <TextInput
          style={[styles.input, styles.textArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surfaceElevated }]}
          value={bio}
          onChangeText={setBio}
          placeholder="Viết vài dòng giới thiệu..."
          placeholderTextColor={theme.muted}
          multiline
          maxLength={200}
        />
        <Text style={[styles.charCount, { color: theme.muted }]}>{bio.length}/200</Text>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: theme.accent }]}
          onPress={handleSave}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.saveBtnText}>Lưu thay đổi</Text>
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.xs,
    textAlign: 'right',
    marginTop: Spacing.xxs,
  },
  saveBtn: {
    borderRadius: 10,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  saveBtnText: {
    fontFamily: FontFamily.sansMedium,
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: '#FFF',
  },
});
