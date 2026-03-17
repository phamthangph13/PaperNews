import { create } from 'zustand';
import { Article, ArticleStatus } from '../types/article';
import { articleApi, ArticleListParams, PaginationInfo } from '../services/articleApi';

interface ArticleState {
  articles: Article[];
  pagination: PaginationInfo | null;
  currentArticle: Article | null;
  bookmarkedIds: string[];
  isLoading: boolean;
  error: string | null;

  /** Fetch articles list with filters and pagination */
  fetchArticles: (params?: ArticleListParams) => Promise<void>;
  /** Fetch a single article by ID (increments view count) */
  fetchArticleById: (id: string) => Promise<Article | null>;
  /** Create a new article */
  createArticle: (formData: FormData) => Promise<Article | null>;
  /** Update an existing article */
  updateArticle: (id: string, formData: FormData) => Promise<Article | null>;
  /** Delete an article */
  deleteArticle: (id: string) => Promise<boolean>;
  /** Update article status (admin approve/reject) */
  updateArticleStatus: (id: string, status: ArticleStatus, rejectReason?: string) => Promise<boolean>;
  /** Toggle bookmark (client-side only for now) */
  toggleBookmark: (id: string) => void;
  /** Check if article is bookmarked */
  isBookmarked: (id: string) => boolean;
  /** Clear error */
  clearError: () => void;
}

export const useArticleStore = create<ArticleState>((set, get) => ({
  articles: [],
  pagination: null,
  currentArticle: null,
  bookmarkedIds: [],
  isLoading: false,
  error: null,

  fetchArticles: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await articleApi.list(params);
      set({
        articles: data.data.articles,
        pagination: data.data.pagination,
        isLoading: false,
      });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể tải bài viết';
      set({ error: msg, isLoading: false });
    }
  },

  fetchArticleById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await articleApi.getById(id);
      set({ currentArticle: data.data, isLoading: false });
      return data.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể tải bài viết';
      set({ error: msg, isLoading: false });
      return null;
    }
  },

  createArticle: async (formData) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await articleApi.create(formData);
      set((state) => ({
        articles: [data.data, ...state.articles],
        isLoading: false,
      }));
      return data.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể tạo bài viết';
      set({ error: msg, isLoading: false });
      return null;
    }
  },

  updateArticle: async (id, formData) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await articleApi.update(id, formData);
      set((state) => ({
        articles: state.articles.map((a) => (a.id === id ? data.data : a)),
        currentArticle: state.currentArticle?.id === id ? data.data : state.currentArticle,
        isLoading: false,
      }));
      return data.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể cập nhật bài viết';
      set({ error: msg, isLoading: false });
      return null;
    }
  },

  deleteArticle: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await articleApi.delete(id);
      set((state) => ({
        articles: state.articles.filter((a) => a.id !== id),
        isLoading: false,
      }));
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể xóa bài viết';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  updateArticleStatus: async (id, status, rejectReason) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await articleApi.updateStatus(id, status, rejectReason);
      set((state) => ({
        articles: state.articles.map((a) => (a.id === id ? data.data : a)),
        currentArticle: state.currentArticle?.id === id ? data.data : state.currentArticle,
        isLoading: false,
      }));
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể cập nhật trạng thái';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  toggleBookmark: (id) => {
    set((state) => ({
      bookmarkedIds: state.bookmarkedIds.includes(id)
        ? state.bookmarkedIds.filter((bId) => bId !== id)
        : [...state.bookmarkedIds, id],
    }));
  },

  isBookmarked: (id) => get().bookmarkedIds.includes(id),

  clearError: () => set({ error: null }),
}));
