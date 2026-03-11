export type ArticleStatus = 'published' | 'draft' | 'pending' | 'rejected';

export interface Article {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    category: string;
    categorySlug: string;
    authorId: string;
    authorName: string;
    coverImage?: string;
    tags: string[];
    status: ArticleStatus;
    viewCount: number;
    bookmarkCount: number;
    publishedAt: string;
    updatedAt: string;
    isFeatured?: boolean;
    rejectReason?: string;
}
