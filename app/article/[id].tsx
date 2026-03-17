import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Animated, Dimensions, Share, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/hooks/useTheme';
import { useArticleStore } from '../../src/store/articleStore';
import { useAuthStore } from '../../src/store/authStore';
import { AppHeader } from '../../src/components/shared/AppHeader';
import { Icon } from '../../src/components/shared/Icon';
import { useTTS } from '../../src/hooks/useTTS';
import { Avatar, Divider } from '../../src/components/shared/UIComponents';
import { CommentSection } from '../../src/components/shared/CommentSection';
import { FontFamily, FontSize, FontWeight, LineHeight } from '../../src/constants/typography';
import { Spacing } from '../../src/constants/spacing';
import { formatDate, formatNumber } from '../../src/utils/formatters';
import { bookmarkApi } from '../../src/services/bookmarkApi';
import { likeApi } from '../../src/services/likeApi';
import { followApi } from '../../src/services/followApi';
import { useToast } from '../../src/components/shared/ToastProvider';

export default function ArticleDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const fetchArticleById = useArticleStore((s) => s.fetchArticleById);
  const article = useArticleStore((s) => s.currentArticle);
  const user = useAuthStore((s) => s.user);
  const toast = useToast();
  const tts = useTTS();

  // Interaction state
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [following, setFollowing] = useState(false);
  const [commentCount, setCommentCount] = useState(0);
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    if (id) fetchArticleById(id);
  }, [id]);

  // When article loads, check liked/bookmarked status
  useEffect(() => {
    if (!article || !user) return;
    setLikeCount(article.likeCount ?? 0);
    setCommentCount(article.commentCount ?? 0);

    const checkStatus = async () => {
      try {
        const [likeRes, bmRes, followRes] = await Promise.allSettled([
          likeApi.check(article.id),
          bookmarkApi.check(article.id),
          followApi.check(article.author.id),
        ]);
        if (likeRes.status === 'fulfilled') setLiked(likeRes.value.data.data.liked);
        if (bmRes.status === 'fulfilled') setBookmarked(bmRes.value.data.data.bookmarked);
        if (followRes.status === 'fulfilled') setFollowing(followRes.value.data.data.following);
      } catch {
        /* silent */
      }
    };
    checkStatus();
  }, [article, user]);

  const handleLike = async () => {
    if (!user) return toast.info('Vui lòng đăng nhập để thích bài viết');
    try {
      const { data } = await likeApi.toggle(article!.id);
      setLiked(data.data.liked);
      setLikeCount(data.data.likeCount);
    } catch {
      toast.error('Không thể thực hiện');
    }
  };

  const handleBookmark = async () => {
    if (!user) return toast.info('Vui lòng đăng nhập để lưu bài viết');
    try {
      const { data } = await bookmarkApi.toggle(article!.id);
      setBookmarked(data.data.bookmarked);
    } catch {
      toast.error('Không thể thực hiện');
    }
  };

  const handleFollow = async () => {
    if (!user) return toast.info('Vui lòng đăng nhập để theo dõi');
    try {
      const { data } = await followApi.toggle(article!.author.id);
      setFollowing(data.data.following);
    } catch {
      toast.error('Không thể thực hiện');
    }
  };

  const handleTTS = () => {
    if (!article) return;
    if (tts.state === 'idle') {
      const fullText = `${article.title}. ${article.content}`;
      tts.play(fullText);
    } else if (tts.state === 'playing') {
      tts.pause();
    } else {
      tts.resume();
    }
  };

  const handleShare = async () => {
    if (!article) return;
    try {
      await Share.share({
        title: article.title,
        message: `${article.title}\n\nĐọc thêm trên PaperNews`,
      });
    } catch {
      /* user cancelled */
    }
  };

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const scrollable = contentSize.height - layoutMeasurement.height;
    if (scrollable > 0) {
      setReadingProgress(Math.min(contentOffset.y / scrollable, 1));
    }
  }, []);

  const estimatedReadTime = article
    ? Math.max(1, Math.ceil(article.content.split(/\s+/).length / 200))
    : 0;

  if (!article) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <AppHeader title="" showBack />
        <View style={styles.notFound}>
          <Text style={[styles.notFoundText, { color: theme.text }]}>
            Không tìm thấy bài viết
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <AppHeader
        title=""
        showBack
        rightText={bookmarked ? 'Đã lưu' : 'Lưu bài'}
        onRightPress={handleBookmark}
      />

      {/* Reading progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: theme.borderLight }]}>
        <Animated.View
          style={[
            styles.progressFill,
            { backgroundColor: theme.accent, width: `${Math.round(readingProgress * 100)}%` },
          ]}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Category */}
        <Text style={[styles.category, { color: theme.accent }]}>
          {article.category.name}
        </Text>

        {/* Title */}
        <Text style={[styles.title, { color: theme.text }]}>{article.title}</Text>

        {/* Meta */}
        <View style={styles.metaRow}>
          <Text style={[styles.metaText, { color: theme.muted }]}>{article.author.name}</Text>
          <Text style={[styles.metaDot, { color: theme.muted }]}>·</Text>
          <Text style={[styles.metaText, { color: theme.muted }]}>
            {formatDate(article.publishedAt)}
          </Text>
          <Text style={[styles.metaDot, { color: theme.muted }]}>·</Text>
          <Text style={[styles.metaText, { color: theme.muted }]}>
            {formatNumber(article.viewCount)} lượt xem
          </Text>
          <Text style={[styles.metaDot, { color: theme.muted }]}>·</Text>
          <Text style={[styles.metaText, { color: theme.muted }]}>
            {estimatedReadTime} phút đọc
          </Text>
        </View>

        {/* Action bar */}
        <View style={[styles.actionBar, { borderColor: theme.borderLight }]}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleLike}>
            <Icon
              name={liked ? 'heart' : 'heart-outline'}
              size={18}
              color={liked ? theme.error : theme.muted}
            />
            <Text style={[styles.actionLabel, { color: liked ? theme.error : theme.muted }]}>
              {likeCount > 0 ? formatNumber(likeCount) : 'Thích'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={handleBookmark}>
            <Icon
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={bookmarked ? theme.accent : theme.muted}
            />
            <Text style={[styles.actionLabel, { color: bookmarked ? theme.accent : theme.muted }]}>
              {bookmarked ? 'Đã lưu' : 'Lưu'}
            </Text>
          </TouchableOpacity>

          <View style={styles.actionBtn}>
            <Icon name="chatbubble-outline" size={18} color={theme.muted} />
            <Text style={[styles.actionLabel, { color: theme.muted }]}>
              {commentCount > 0 ? formatNumber(commentCount) : 'Bình luận'}
            </Text>
          </View>

          <TouchableOpacity style={styles.actionBtn} onPress={handleTTS}>
            <Icon
              name={tts.state === 'playing' ? 'pause-circle-outline' : 'volume-high-outline'}
              size={18}
              color={tts.state !== 'idle' ? theme.accent : theme.muted}
            />
            <Text style={[styles.actionLabel, { color: tts.state !== 'idle' ? theme.accent : theme.muted }]}>
              {tts.state === 'idle' ? 'Nghe' : tts.state === 'playing' ? 'Dừng' : 'Tiếp'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
            <Icon name="share-social-outline" size={18} color={theme.muted} />
            <Text style={[styles.actionLabel, { color: theme.muted }]}>Chia sẻ</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 1, backgroundColor: theme.borderLight }} />

        {/* Content */}
        <Text style={[styles.content, { color: theme.text }]}>{article.content}</Text>

        {/* Tags */}
        {article.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            <View style={{ marginBottom: Spacing.md, height: 1, backgroundColor: theme.borderLight }} />
            <View style={styles.tagsRow}>
              {article.tags.map((tag: string) => (
                <View key={tag} style={[styles.tag, { borderColor: theme.border }]}>
                  <Text style={[styles.tagText, { color: theme.secondary }]}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Author info + follow */}
        <View style={{ marginTop: Spacing.lg, height: 1, backgroundColor: theme.borderLight }} />
        <View style={styles.authorSection}>
          <TouchableOpacity
            style={styles.authorLeft}
            onPress={() => router.push(`/author-profile/${article.author.id}`)}
          >
            <Avatar name={article.author.name} size={48} />
            <View style={styles.authorInfo}>
              <Text style={[styles.authorName, { color: theme.text }]}>
                {article.author.name}
              </Text>
              <Text style={[styles.authorLink, { color: theme.accent }]}>
                Xem tất cả bài viết →
              </Text>
            </View>
          </TouchableOpacity>

          {user && user.id !== article.author.id && (
            <TouchableOpacity
              style={[
                styles.followBtn,
                following
                  ? { borderColor: theme.border }
                  : { backgroundColor: theme.accent },
              ]}
              onPress={handleFollow}
            >
              <Text
                style={[
                  styles.followText,
                  { color: following ? theme.secondary : '#FFF' },
                ]}
              >
                {following ? 'Đang theo dõi' : 'Theo dõi'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Comments */}
        <View style={{ marginTop: Spacing.md, height: 1, backgroundColor: theme.borderLight }} />
        <CommentSection
          articleId={article.id}
          commentCount={commentCount}
          onCommentCountChange={setCommentCount}
        />
      </ScrollView>

      {/* TTS floating mini-player */}
      {tts.state !== 'idle' && (
        <View style={[styles.ttsPlayer, { backgroundColor: theme.surfaceElevated, borderTopColor: theme.borderLight }]}>
          {/* Progress bar */}
          <View style={[styles.ttsProgressTrack, { backgroundColor: theme.borderLight }]}>
            <Animated.View
              style={[
                styles.ttsProgressFill,
                { backgroundColor: theme.accent, width: `${Math.round(tts.progress * 100)}%` },
              ]}
            />
          </View>

          <View style={styles.ttsRow}>
            {/* Play / Pause */}
            <TouchableOpacity onPress={handleTTS} style={styles.ttsBtn} activeOpacity={0.7}>
              <Icon
                name={tts.state === 'playing' ? 'pause-circle' : 'play-circle'}
                size={36}
                color={theme.accent}
              />
            </TouchableOpacity>

            {/* Label */}
            <View style={styles.ttsInfo}>
              <Text style={[styles.ttsTitle, { color: theme.text }]} numberOfLines={1}>
                {article.title}
              </Text>
              <Text style={[styles.ttsStatus, { color: theme.muted }]}>
                {tts.state === 'playing' ? 'Đang đọc...' : 'Tạm dừng'}
              </Text>
            </View>

            {/* Stop */}
            <TouchableOpacity onPress={tts.stop} style={styles.ttsBtn} activeOpacity={0.7}>
              <Icon name="stop-circle-outline" size={28} color={theme.error} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  progressTrack: { height: 3, width: '100%' },
  progressFill: { height: 3 },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFoundText: { fontFamily: FontFamily.serif, fontSize: FontSize.lg },
  category: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: FontFamily.serif,
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    lineHeight: FontSize['3xl'] * LineHeight.tight,
    marginBottom: Spacing.md,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  metaText: { fontFamily: FontFamily.sans, fontSize: FontSize.xs },
  metaDot: { marginHorizontal: Spacing.xs, fontSize: FontSize.xs },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.md,
    marginVertical: Spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  actionLabel: { fontFamily: FontFamily.sans, fontSize: FontSize.sm },
  content: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.base,
    lineHeight: FontSize.base * LineHeight.relaxed,
    marginTop: Spacing.lg,
  },
  tagsContainer: { marginTop: Spacing.lg },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  tag: {
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: Spacing.xxs,
    paddingHorizontal: Spacing.sm,
  },
  tagText: { fontFamily: FontFamily.sans, fontSize: FontSize.xs },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
  },
  authorLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  authorInfo: { marginLeft: Spacing.md, flex: 1 },
  authorName: {
    fontFamily: FontFamily.sansMedium,
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  },
  authorLink: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.sm,
    marginTop: Spacing.xxs,
  },
  followBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  followText: {
    fontFamily: FontFamily.sansMedium,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },

  // TTS mini-player
  ttsPlayer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    paddingBottom: 20, // safe area
  },
  ttsProgressTrack: {
    height: 3,
    width: '100%',
  },
  ttsProgressFill: {
    height: 3,
  },
  ttsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  ttsBtn: {
    padding: Spacing.xxs,
  },
  ttsInfo: {
    flex: 1,
  },
  ttsTitle: {
    fontFamily: FontFamily.sansMedium,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  ttsStatus: {
    fontFamily: FontFamily.sans,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
});
