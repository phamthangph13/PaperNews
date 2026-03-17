import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../src/hooks/useTheme';
import { useAuthStore } from '../src/store/authStore';
import { AppHeader } from '../src/components/shared/AppHeader';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../src/constants/typography';
import { Spacing } from '../src/constants/spacing';
import { userApi } from '../src/services/userApi';
import { useToast } from '../src/components/shared/ToastProvider';

export default function RequestAuthorScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (user?.role === 'author' || user?.role === 'admin') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <AppHeader title="Yêu cầu làm tác giả" showBack />
        <View style={styles.alreadyAuthor}>
          <Text style={[styles.alreadyText, { color: theme.text }]}>
            Bạn đã là {user.role === 'author' ? 'tác giả' : 'quản trị viên'}!
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleSubmit = async () => {
    if (!reason.trim()) return toast.error('Vui lòng cho biết lý do');
    setIsLoading(true);
    try {
      await userApi.requestAuthor(reason.trim());
      toast.success('Yêu cầu đã được gửi. Admin sẽ xem xét sớm.');
      router.back();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Không thể gửi yêu cầu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <AppHeader title="Yêu cầu làm tác giả" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.heading, { color: theme.text }]}>Trở thành tác giả</Text>
        <Text style={[styles.desc, { color: theme.secondary }]}>
          Khi trở thành tác giả, bạn có thể viết và xuất bản bài viết trên PaperNews.
          Yêu cầu sẽ được admin xem xét và phê duyệt.
        </Text>

        <Text style={[styles.label, { color: theme.muted }]}>Lý do / Giới thiệu bản thân</Text>
        <TextInput
          style={[styles.textArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surfaceElevated }]}
          value={reason}
          onChangeText={setReason}
          placeholder="Tại sao bạn muốn trở thành tác giả? Bạn muốn viết về chủ đề gì?"
          placeholderTextColor={theme.muted}
          multiline
          maxLength={500}
        />
        <Text style={[styles.charCount, { color: theme.muted }]}>{reason.length}/500</Text>

        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: theme.accent }]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitText}>Gửi yêu cầu</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg },
  alreadyAuthor: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  alreadyText: { fontFamily: FontFamily.serif, fontSize: FontSize.lg },
  heading: {
    fontFamily: FontFamily.serif,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
  },
  desc: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.base,
    lineHeight: FontSize.base * LineHeight.relaxed,
    marginBottom: Spacing.lg,
  },
  label: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  textArea: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.base,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.xs,
    textAlign: 'right',
    marginTop: Spacing.xxs,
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
