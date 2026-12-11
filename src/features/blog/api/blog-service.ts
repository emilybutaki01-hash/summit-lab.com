import type {
  ApiEnvelope,
  ArticleAdmin,
  ArticleCreatePayload,
  ArticleDetail,
  ArticleFilter,
  ArticleImageAsset,
  ArticleSummary,
  ArticleUpdatePayload,
  Category,
  CategoryPayload,
  PageResult,
} from '../types';
import { http } from '@/services/api/client';

const ADMIN = '/admin/blog';
const PUBLIC = '/public/blog';
const API_OPTIONS = { apiPrefix: '/api/v1' } as const;
const PUBLIC_API_OPTIONS = {
  ...API_OPTIONS,
  skipAuthRefresh: true,
  skipSessionHandling: true,
} as const;

interface BackendMediaAsset {
  id: string;
  secureUrl: string;
}

interface BackendBlogPost {
  id: string;
  title: string;
  slug: string;
  summary?: string;
  content: string;
  categoryId?: string;
  categoryName?: string;
  categoryNames?: string[];
  authorId?: string;
  authorName?: string;
  authorNames?: string[];
  authorUsername?: string;
  coverImage?: BackendMediaAsset | null;
  status: ArticleAdmin['status'];
  featured: boolean;
  scheduledPublishAt?: string;
  publishedAt?: string;
  readingTimeMinutes?: number;
  tags?: string;
  createdAt?: string;
  updatedAt?: string;
}

const unwrap = <T,>(res: ApiEnvelope<T> | T): T =>
  res && typeof res === 'object' && 'data' in (res as Record<string, unknown>)
    ? (res as ApiEnvelope<T>).data
    : (res as T);

const qs = (params?: Record<string, unknown>): string => {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : '';
};

const splitTags = (tags?: string) =>
  (tags ?? '').split(',').map((tag) => tag.trim()).filter(Boolean);

const toSummary = (post: BackendBlogPost): ArticleSummary => ({
  id: post.id,
  categoryId: post.categoryId,
  title: post.title,
  slug: post.slug,
  excerpt: post.summary,
  coverImageUrl: post.coverImage?.secureUrl,
  categoryName: post.categoryName,
  categoryNames: post.categoryNames,
  authorName: post.authorName,
  authorNames: post.authorNames,
  publishedAt: post.publishedAt,
  featured: post.featured,
  readingTimeMinutes: post.readingTimeMinutes,
});

const toAdminArticle = (post: BackendBlogPost): ArticleAdmin => ({
  ...toSummary(post),
  contentJson: post.content,
  tags: post.tags ?? '',
  authorId: post.authorId,
  status: post.status,
  scheduledPublishAt: post.scheduledPublishAt,
  featuredImageId: post.coverImage?.id,
  featuredImageUrl: post.coverImage?.secureUrl,
  readingTimeMinutes: post.readingTimeMinutes,
  createdAt: post.createdAt,
  updatedAt: post.updatedAt,
});

const toRequest = (payload: ArticleCreatePayload | ArticleUpdatePayload) => ({
  title: payload.title,
  summary: payload.excerpt,
  content: payload.contentJson,
  categoryId: payload.categoryId,
  tags: payload.tags,
  featured: payload.featured,
  coverImageMediaId: payload.featuredImageId,
  scheduledPublishAt: payload.scheduledPublishAt,
});

const toPage = <TInput, TOutput>(
  page: PageResult<TInput>,
  map: (item: TInput) => TOutput,
): PageResult<TOutput> => ({ ...page, content: page.content.map(map) });

const isPublished = (post: BackendBlogPost) => post.status === 'PUBLISHED';

export const blogService = {
  async publicList(params: {
    page?: number;
    size?: number;
    categoryId?: string;
    featured?: boolean;
    search?: string;
  }): Promise<PageResult<ArticleSummary>> {
    const res = await http.get<PageResult<BackendBlogPost>>(
      `${PUBLIC}/posts${qs(params)}`,
      PUBLIC_API_OPTIONS,
    );
    const page = unwrap(res);
    return toPage({ ...page, content: page.content.filter(isPublished) }, toSummary);
  },

  async publicFeatured(): Promise<ArticleSummary | null> {
    const page = await this.publicList({ page: 0, size: 1, featured: true });
    return page.content[0] ?? null;
  },

  async publicBySlug(slug: string): Promise<ArticleDetail> {
    const res = await http.get<BackendBlogPost>(
      `${PUBLIC}/posts/${encodeURIComponent(slug)}`,
      PUBLIC_API_OPTIONS,
    );
    const post = unwrap(res);
    if (!isPublished(post)) {
      throw new Error('This article is not publicly available.');
    }
    return {
      ...toSummary(post),
      contentJson: post.content,
      tags: splitTags(post.tags),
    };
  },

  async publicRelated(slug: string, limit = 3): Promise<ArticleSummary[]> {
    const article = await this.publicBySlug(slug);
    const page = await this.publicList({
      page: 0,
      size: limit + 1,
      categoryId: article.categoryId,
    });
    return page.content.filter((item) => item.slug !== slug).slice(0, limit);
  },

  async publicCategories(): Promise<Category[]> {
    const res = await http.get<Category[]>(`${PUBLIC}/categories`, PUBLIC_API_OPTIONS);
    return unwrap(res).filter((category) => category.active);
  },

  async adminList(filter: ArticleFilter): Promise<PageResult<ArticleAdmin>> {
    const sort = filter.sortBy
      ? `${filter.sortBy},${filter.sortDirection ?? 'desc'}`
      : undefined;
    const res = await http.get<PageResult<BackendBlogPost>>(
      `${ADMIN}/posts${qs({
        status: filter.status,
        categoryId: filter.categoryId,
        search: filter.search,
        featured: filter.featured,
        page: filter.page,
        size: filter.size,
        sort,
      })}`,
      API_OPTIONS,
    );
    return toPage(unwrap(res), toAdminArticle);
  },

  async adminGet(id: string): Promise<ArticleAdmin> {
    const res = await http.get<BackendBlogPost>(
      `${ADMIN}/posts/${encodeURIComponent(id)}`,
      API_OPTIONS,
    );
    return toAdminArticle(unwrap(res));
  },

  async adminCreate(payload: ArticleCreatePayload): Promise<ArticleAdmin> {
    const res = await http.post<BackendBlogPost>(
      `${ADMIN}/posts`,
      toRequest(payload),
      API_OPTIONS,
    );
    return toAdminArticle(unwrap(res));
  },

  async adminUpdate(id: string, payload: ArticleUpdatePayload): Promise<ArticleAdmin> {
    const res = await http.put<BackendBlogPost>(
      `${ADMIN}/posts/${encodeURIComponent(id)}`,
      toRequest(payload),
      API_OPTIONS,
    );
    return toAdminArticle(unwrap(res));
  },

  async adminDelete(id: string): Promise<void> {
    await http.delete(`${ADMIN}/posts/${encodeURIComponent(id)}`, API_OPTIONS);
  },

  async adminPublish(id: string): Promise<ArticleAdmin> {
    const res = await http.patch<BackendBlogPost>(
      `${ADMIN}/posts/${encodeURIComponent(id)}/publish`,
      undefined,
      API_OPTIONS,
    );
    return toAdminArticle(unwrap(res));
  },

  async adminUnpublish(id: string): Promise<ArticleAdmin> {
    const res = await http.patch<BackendBlogPost>(
      `${ADMIN}/posts/${encodeURIComponent(id)}/unpublish`,
      undefined,
      API_OPTIONS,
    );
    return toAdminArticle(unwrap(res));
  },

  async adminArchive(id: string): Promise<ArticleAdmin> {
    const res = await http.patch<BackendBlogPost>(
      `${ADMIN}/posts/${encodeURIComponent(id)}/archive`,
      undefined,
      API_OPTIONS,
    );
    return toAdminArticle(unwrap(res));
  },

  async adminUploadImage(file: Blob): Promise<ArticleImageAsset> {
    const form = new FormData();
    form.append('file', file, (file as File).name ?? 'image.png');
    const res = await http.post<BackendMediaAsset>(
      '/admin/media/upload-image',
      form,
      { ...API_OPTIONS, query: { folder: 'blog', moduleName: 'BLOG' } },
    );
    const asset = unwrap(res);
    return { id: asset.id, url: asset.secureUrl };
  },

  async adminUploadCover(postId: string, file: Blob): Promise<ArticleAdmin> {
    const form = new FormData();
    form.append('file', file, (file as File).name ?? 'cover.png');
    const res = await http.post<BackendBlogPost>(
      `${ADMIN}/posts/${encodeURIComponent(postId)}/cover`,
      form,
      API_OPTIONS,
    );
    return toAdminArticle(unwrap(res));
  },

  async adminDeleteImage(id: string): Promise<void> {
    await http.delete(`/admin/media/${encodeURIComponent(id)}`, API_OPTIONS);
  },

  async adminListCategories(): Promise<Category[]> {
    // The backend exposes active categories publicly but has no admin GET
    // mapping; the admin editor only needs selectable active categories.
    return this.publicCategories();
  },

  async adminCreateCategory(payload: CategoryPayload): Promise<Category> {
    const res = await http.post<Category>(
      `${ADMIN}/categories`,
      payload,
      API_OPTIONS,
    );
    return unwrap(res);
  },
};
