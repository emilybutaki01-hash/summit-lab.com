export type ArticleStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED';
export interface ArticleImageAsset {
  id: string;
  url: string;
}

export interface ArticleSummary {
  id: string;
  categoryId?: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImageUrl?: string;
  categoryName?: string;
  categoryNames?: string[];
  categorySlug?: string;
  authorName?: string;
  authorNames?: string[];
  publishedAt?: string;
  featured: boolean;
  readingTimeMinutes?: number;
}

export interface ArticleDetail extends ArticleSummary {
  contentJson: string;
  tags: string[];
}

export interface ArticleAdmin {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  contentJson: string;
  categoryId?: string;
  categoryName?: string;
  tags: string;
  authorId?: string;
  authorName?: string;
  status: ArticleStatus;
  publishedAt?: string;
  scheduledPublishAt?: string;
  featured: boolean;
  featuredImageId?: string;
  featuredImageUrl?: string;
  readingTimeMinutes?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ArticleCreatePayload {
  title: string;
  excerpt?: string;
  contentJson: string;
  categoryId?: string;
  tags?: string;
  featured?: boolean;
  featuredImageId?: string | null;
  scheduledPublishAt?: string;
}

export type ArticleUpdatePayload = ArticleCreatePayload;

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  active: boolean;
}

export interface CategoryPayload {
  name: string;
  description?: string;
  active?: boolean;
}

export interface ArticleFilter {
  status?: ArticleStatus;
  categoryId?: string;
  search?: string;
  featured?: boolean;
  page?: number;
  size?: number;
  sortBy?: 'createdAt' | 'updatedAt';
  sortDirection?: 'asc' | 'desc';
}

export interface PageResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string | null;
  data: T;
  timestamp: string;
}
