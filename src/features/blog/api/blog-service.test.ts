import { afterEach, describe, expect, it, vi } from 'vitest';
import { http } from '@/services/api/client';
import { blogService } from './blog-service';

afterEach(() => {
  vi.restoreAllMocks();
});

const apiOptions = { apiPrefix: '/api/v1' };
const publicOptions = {
  ...apiOptions,
  skipAuthRefresh: true,
  skipSessionHandling: true,
};

const backendPost = {
  id: 'post-id',
  title: 'A sample article',
  slug: 'a-sample-article',
  summary: 'Short summary',
  content: '{"type":"doc"}',
  categoryId: 'category-id',
  categoryName: 'Research',
  authorId: 'author-id',
  authorName: 'A. Writer',
  coverImage: { id: 'image-id', secureUrl: 'https://example.test/cover.png' },
  status: 'DRAFT',
  featured: false,
  readingTimeMinutes: 2,
  tags: 'research, policy',
};

const publishedPost = { ...backendPost, status: 'PUBLISHED' as const };

function page(content: unknown[]) {
  return {
    data: {
      content,
      page: 0,
      size: 9,
      totalElements: content.length,
      totalPages: content.length ? 1 : 0,
      first: true,
      last: true,
    },
  };
}

describe('public Blog API contract', () => {
  it('uses the existing public posts, detail, and categories routes', async () => {
    const get = vi.spyOn(http, 'get')
      .mockResolvedValueOnce(page([publishedPost]) as never)
      .mockResolvedValueOnce({ data: publishedPost } as never)
      .mockResolvedValueOnce({
        data: [{ id: 'category-id', name: 'Research', slug: 'research', active: true }],
      } as never)
      .mockResolvedValueOnce({ data: publishedPost } as never)
      .mockResolvedValueOnce(page([publishedPost]) as never);

    await blogService.publicList({
      page: 0,
      size: 9,
      categoryId: 'category-id',
      featured: true,
      search: 'policy',
    });
    await blogService.publicBySlug('story with spaces');
    await blogService.publicCategories();
    await blogService.publicRelated('story with spaces', 2);

    expect(get).toHaveBeenNthCalledWith(
      1,
      '/public/blog/posts?page=0&size=9&categoryId=category-id&featured=true&search=policy',
      publicOptions,
    );
    expect(get).toHaveBeenNthCalledWith(
      2,
      '/public/blog/posts/story%20with%20spaces',
      publicOptions,
    );
    expect(get).toHaveBeenNthCalledWith(3, '/public/blog/categories', publicOptions);
    expect(get).toHaveBeenNthCalledWith(
      4,
      '/public/blog/posts/story%20with%20spaces',
      publicOptions,
    );
    expect(get).toHaveBeenNthCalledWith(
      5,
      '/public/blog/posts?page=0&size=3&categoryId=category-id',
      publicOptions,
    );
  });

  it('derives featured articles from the supported featured listing filter', async () => {
    const get = vi.spyOn(http, 'get').mockResolvedValue(page([publishedPost]) as never);

    await expect(blogService.publicFeatured()).resolves.toMatchObject({
      id: backendPost.id,
      excerpt: backendPost.summary,
      coverImageUrl: backendPost.coverImage.secureUrl,
    });
    expect(get).toHaveBeenCalledWith(
      '/public/blog/posts?page=0&size=1&featured=true',
      publicOptions,
    );
  });

  it('filters non-published articles from public lists and details', async () => {
    const get = vi.spyOn(http, 'get')
      .mockResolvedValueOnce(page([
        publishedPost,
        backendPost,
        { ...backendPost, id: 'archived', status: 'ARCHIVED' },
      ]) as never)
      .mockResolvedValueOnce({ data: backendPost } as never);

    const result = await blogService.publicList({ page: 0, size: 9 });
    await expect(blogService.publicBySlug('draft')).rejects.toThrow(
      'This article is not publicly available.',
    );

    expect(result.content.map((article) => article.id)).toEqual([publishedPost.id]);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it('returns only active categories and maps published media URLs', async () => {
    const get = vi.spyOn(http, 'get')
      .mockResolvedValueOnce({
        data: [
          { id: 'active', name: 'Research', slug: 'research', active: true },
          { id: 'inactive', name: 'Internal', slug: 'internal', active: false },
        ],
      } as never)
      .mockResolvedValueOnce({ data: publishedPost } as never);

    await expect(blogService.publicCategories()).resolves.toMatchObject([{ id: 'active' }]);
    await expect(blogService.publicBySlug('a-sample-article')).resolves.toMatchObject({
      coverImageUrl: 'https://example.test/cover.png',
    });
  });
});

describe('admin Blog API contract', () => {
  it('uses the backend posts route and pageable filters', async () => {
    const get = vi.spyOn(http, 'get').mockResolvedValue(page([backendPost]) as never);

    const result = await blogService.adminList({
      status: 'PUBLISHED',
      categoryId: 'category-id',
      search: 'research',
      featured: true,
      page: 0,
      size: 15,
      sortBy: 'updatedAt',
      sortDirection: 'desc',
    });

    expect(get).toHaveBeenCalledWith(
      '/admin/blog/posts?status=PUBLISHED&categoryId=category-id&search=research&featured=true&page=0&size=15&sort=updatedAt%2Cdesc',
      apiOptions,
    );
    expect(result.content[0]).toMatchObject({
      id: backendPost.id,
      excerpt: backendPost.summary,
      contentJson: backendPost.content,
      featuredImageId: backendPost.coverImage.id,
      featuredImageUrl: backendPost.coverImage.secureUrl,
    });
  });

  it('keeps create, update, publish, and image operations on existing backend routes', async () => {
    const get = vi.spyOn(http, 'get')
      .mockResolvedValueOnce({ data: backendPost } as never)
      .mockResolvedValueOnce({ data: [{ id: 'category-id', name: 'Research', slug: 'research', active: true }] } as never);
    const post = vi.spyOn(http, 'post')
      .mockResolvedValueOnce({ data: backendPost } as never)
      .mockResolvedValueOnce({ data: backendPost } as never)
      .mockResolvedValueOnce({ data: { id: 'image-id', secureUrl: 'https://example.test/cover.png' } } as never)
      .mockResolvedValueOnce({ data: { id: 'category-id', name: 'Updates', slug: 'updates', active: true } } as never);
    const patch = vi.spyOn(http, 'patch')
      .mockResolvedValueOnce({ data: backendPost } as never)
      .mockResolvedValueOnce({ data: backendPost } as never)
      .mockResolvedValueOnce({ data: backendPost } as never);
    const put = vi.spyOn(http, 'put').mockResolvedValue({ data: backendPost } as never);
    const del = vi.spyOn(http, 'delete').mockResolvedValue({ data: null } as never);

    await blogService.adminGet('post-id');
    await blogService.adminCreate({
      title: backendPost.title,
      excerpt: backendPost.summary,
      contentJson: backendPost.content,
      categoryId: 'category-id',
      tags: backendPost.tags,
      featuredImageId: 'image-id',
    });
    await blogService.adminUpdate('post-id', {
      title: backendPost.title,
      contentJson: backendPost.content,
    });
    await blogService.adminDelete('post-id');
    await blogService.adminPublish('post-id');
    await blogService.adminUnpublish('post-id');
    await blogService.adminArchive('post-id');
    await blogService.adminListCategories();
    await blogService.adminCreateCategory({ name: 'Updates' });
    const uploaded = await blogService.adminUploadImage(new Blob(['image']));
    await blogService.adminDeleteImage('image-id');

    expect(get).toHaveBeenNthCalledWith(1, '/admin/blog/posts/post-id', apiOptions);
    expect(get).toHaveBeenNthCalledWith(
      2,
      '/public/blog/categories',
      publicOptions,
    );
    expect(post).toHaveBeenNthCalledWith(
      1,
      '/admin/blog/posts',
      {
        title: backendPost.title,
        summary: backendPost.summary,
        content: backendPost.content,
        categoryId: 'category-id',
        tags: backendPost.tags,
        featured: undefined,
        coverImageMediaId: 'image-id',
        scheduledPublishAt: undefined,
      },
      apiOptions,
    );
    expect(put).toHaveBeenCalledWith(
      '/admin/blog/posts/post-id',
      {
        title: backendPost.title,
        summary: undefined,
        content: backendPost.content,
        categoryId: undefined,
        tags: undefined,
        featured: undefined,
        coverImageMediaId: undefined,
        scheduledPublishAt: undefined,
      },
      apiOptions,
    );
    expect(del).toHaveBeenNthCalledWith(1, '/admin/blog/posts/post-id', apiOptions);
    expect(patch).toHaveBeenNthCalledWith(
      1,
      '/admin/blog/posts/post-id/publish',
      undefined,
      apiOptions,
    );
    expect(patch).toHaveBeenNthCalledWith(
      2,
      '/admin/blog/posts/post-id/unpublish',
      undefined,
      apiOptions,
    );
    expect(patch).toHaveBeenNthCalledWith(
      3,
      '/admin/blog/posts/post-id/archive',
      undefined,
      apiOptions,
    );
    expect(post).toHaveBeenNthCalledWith(
      3,
      '/admin/media/upload-image',
      expect.any(FormData),
      { ...apiOptions, query: { folder: 'blog', moduleName: 'BLOG' } },
    );
    expect(del).toHaveBeenNthCalledWith(2, '/admin/media/image-id', apiOptions);
    const uploadForm = post.mock.calls[2][1] as FormData;
    expect(uploadForm.get('file')).toBeInstanceOf(File);
    expect(Array.from(uploadForm.keys())).toEqual(['file']);
    expect(uploaded).toEqual({ id: 'image-id', url: 'https://example.test/cover.png' });
  });
});
