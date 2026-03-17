import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { commentApi, Comment } from '../../services/commentApi';
import { Avatar } from './UIComponents';
import { FontFamily, FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';
import { useConfirm } from './ConfirmDialog';
import { useToast } from './ToastProvider';

interface CommentSectionProps {
  articleId: string;
  commentCount: number;
  onCommentCountChange?: (count: number) => void;
}

export function CommentSection({ articleId, commentCount, onCommentCountChange }: CommentSectionProps) {
  const theme = useTheme();
  const { confirm } = useConfirm();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [totalCount, setTotalCount] = useState(commentCount);

  const fetchComments = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await commentApi.list(articleId, { limit: 50 });
      setComments(data.data.comments);
      setTotalCount(data.data.pagination.total);
    } catch {
      /* silent */
    } finally {
      setIsLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleSend = async () => {
    if (!newComment.trim() || isSending) return;
    setIsSending(true);
    try {
      const { data } = await commentApi.create(articleId, newComment.trim());
      setComments((prev) => [data.data, ...prev]);
      setTotalCount((c) => c + 1);
      onCommentCountChange?.(totalCount + 1);
      setNewComment('');
    } catch {
      toast.error('Không thể gửi bình luận');
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = (commentId: string) => {
    confirm({
      title: 'Xóa bình luận',
      message: 'Bạn có chắc muốn xóa bình luận này?',
      confirmText: 'Xóa',
      destructive: true,
      onConfirm: async () => {
        try {
          await commentApi.delete(commentId);
          setComments((prev) => prev.filter((c) => c.id !== commentId));
          setTotalCount((c) => c - 1);
          onCommentCountChange?.(totalCount - 1);
        } catch {
          toast.error('Không thể xóa bình luận');
        }
      },
    });
  };

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'vừa xong';
    if (mins < 60) return `${mins} phút trước`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} giờ trước`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} ngày trước`;
    return new Date(dateStr).toLocaleDateString('vi-VN');
  };

  const renderComment = ({ item }: { item: Comment }) => (
    <View style={[styles.commentItem, { borderBottomColor: theme.borderLight }]}>
      <Avatar name={item.user.name} size={32} />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={[styles.commentAuthor, { color: theme.text }]}>{item.user.name}</Text>
          <Text style={[styles.commentTime, { color: theme.muted }]}>
            {formatTimeAgo(item.createdAt)}
          </Text>
        </View>
        <Text style={[styles.commentText, { color: theme.secondary }]}>{item.content}</Text>
        {user && user.id === item.user.id && (
          <TouchableOpacity onPress={() => handleDelete(item.id)}>
            <Text style={[styles.deleteBtn, { color: theme.error }]}>Xóa</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Bình luận ({totalCount})
      </Text>

      {/* Input */}
      {user ? (
        <View style={[styles.inputRow, { borderColor: theme.border }]}>
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="Viết bình luận..."
            placeholderTextColor={theme.muted}
            value={newComment}
            onChangeText={setNewComment}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!newComment.trim() || isSending}
            style={[
              styles.sendBtn,
              { backgroundColor: newComment.trim() ? theme.accent : theme.borderLight },
            ]}
          >
            {isSending ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={styles.sendText}>Gửi</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={[styles.loginHint, { color: theme.muted }]}>
          Đăng nhập để bình luận
        </Text>
      )}

      {/* List */}
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: Spacing.lg }} color={theme.accent} />
      ) : comments.length === 0 ? (
        <Text style={[styles.emptyText, { color: theme.muted }]}>
          Chưa có bình luận nào
        </Text>
      ) : (
        comments.map((item) => (
          <React.Fragment key={item.id}>{renderComment({ item })}</React.Fragment>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: Spacing.lg },
  sectionTitle: {
    fontFamily: FontFamily.serif,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.md,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.sans,
    fontSize: FontSize.sm,
    maxHeight: 80,
    paddingVertical: Spacing.xxs,
  },
  sendBtn: {
    marginLeft: Spacing.sm,
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  sendText: {
    fontFamily: FontFamily.sansMedium,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: '#FFF',
  },
  loginHint: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.sm,
    marginBottom: Spacing.md,
    fontStyle: 'italic',
  },
  emptyText: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  commentItem: {
    flexDirection: 'row',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  commentContent: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xxs,
  },
  commentAuthor: {
    fontFamily: FontFamily.sansMedium,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  commentTime: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.xxs,
  },
  commentText: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  deleteBtn: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.xs,
    marginTop: Spacing.xxs,
  },
});
