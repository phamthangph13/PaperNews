export type ArticleStatus = 'published' | 'draft' | 'pending' | 'rejected';

/** Populated author sub-document returned by the API */
export interface ArticleAuthor {
  id: string;
  name: string;
  avatarUrl?: string;
  bio?: string;
}

/** Populated category sub-document returned by the API */
export interface Category {
  id: string;
  name: string;
  slug: string;
  articleCount?: number;
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: Category;
  author: ArticleAuthor;
  coverImage?: string;
  tags: string[];
  status: ArticleStatus;
  viewCount: number;
  bookmarkCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: string;
  updatedAt: string;
  createdAt: string;
  isFeatured?: boolean;
  rejectReason?: string;
}
