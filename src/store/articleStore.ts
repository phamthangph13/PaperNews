import { create } from 'zustand';
import { Article, ArticleStatus } from '../types/article';
import { mockArticles } from '../data/articles';

interface ArticleState {
    articles: Article[];
    bookmarkedIds: string[];
    toggleBookmark: (id: string) => void;
    isBookmarked: (id: string) => boolean;
    getArticleById: (id: string) => Article | undefined;
    getArticlesByCategory: (slug: string) => Article[];
    getArticlesByAuthor: (authorId: string) => Article[];
    getArticlesByStatus: (status: ArticleStatus) => Article[];
    getPublishedArticles: () => Article[];
    getFeaturedArticles: () => Article[];
    getPendingArticles: () => Article[];
    updateArticleStatus: (id: string, status: ArticleStatus, rejectReason?: string) => void;
}

export const useArticleStore = create<ArticleState>((set, get) => ({
    articles: mockArticles,
    bookmarkedIds: ['1', '4'],

    toggleBookmark: (id: string) => {
        set((state) => ({
            bookmarkedIds: state.bookmarkedIds.includes(id)
                ? state.bookmarkedIds.filter((bId) => bId !== id)
                : [...state.bookmarkedIds, id],
        }));
    },

    isBookmarked: (id: string) => {
        return get().bookmarkedIds.includes(id);
    },

    getArticleById: (id: string) => {
        return get().articles.find((a) => a.id === id);
    },

    getArticlesByCategory: (slug: string) => {
        return get().articles.filter((a) => a.categorySlug === slug && a.status === 'published');
    },

    getArticlesByAuthor: (authorId: string) => {
        return get().articles.filter((a) => a.authorId === authorId);
    },

    getArticlesByStatus: (status: ArticleStatus) => {
        return get().articles.filter((a) => a.status === status);
    },

    getPublishedArticles: () => {
        return get().articles.filter((a) => a.status === 'published');
    },

    getFeaturedArticles: () => {
        return get().articles.filter((a) => a.isFeatured && a.status === 'published');
    },

    getPendingArticles: () => {
        return get().articles.filter((a) => a.status === 'pending');
    },

    updateArticleStatus: (id, status, rejectReason) => {
        set((state) => ({
            articles: state.articles.map((a) =>
                a.id === id ? { ...a, status, rejectReason } : a
            ),
        }));
    },
}));
