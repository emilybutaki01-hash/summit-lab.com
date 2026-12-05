import { http } from "@/services/api/client";
import { buildYouTubeEmbedUrl, extractYouTubeVideoId } from "../utils/youtube-video-url";
import type {
  GalleryAlbum,
  GalleryAlbumRequest,
  GalleryAdminAlbumFilter,
  GalleryAdminImageFilter,
  GalleryAdminVideoFilter,
  GalleryCategory,
  GalleryCategoryFilter,
  GalleryCategoryRequest,
  GalleryImage,
  GalleryImageFilter,
  GalleryImageMetadataRequest,
  GalleryPage,
  GalleryPageQuery,
  GalleryPublicationStatus,
  GalleryVideo,
  GalleryVideoFilter,
  YouTubeVideoRequest,
} from "../types";

const API_PREFIX = "/api/v1";
const PAGE_SIZE = 100;
const PUBLIC_OPTIONS = {
  apiPrefix: API_PREFIX,
  skipAuthRefresh: true,
  skipSessionHandling: true,
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unwrap(value: unknown): unknown {
  if (isRecord(value) && "data" in value) return value.data;
  return value;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new Error(`The gallery API returned an invalid ${field}.`);
  }
  return value;
}

function optionalString(value: unknown, field: string): string {
  if (value === null || value === undefined) return "";
  return requiredString(value, field);
}

function optionalNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function nonnegativeInteger(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new Error("The gallery API returned invalid pagination metadata.");
  }
  return value;
}

function status(value: unknown): GalleryPublicationStatus {
  if (value !== "DRAFT" && value !== "PUBLISHED" && value !== "ARCHIVED") {
    throw new Error("The gallery API returned an invalid publication status.");
  }
  return value;
}

function normalizeMedia(value: unknown): GalleryImage["media"] {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) {
    throw new Error("The gallery API returned media without a secure URL.");
  }
  const secureUrl = [value.secureUrl, value.url, value.imageUrl, value.mediaUrl]
    .find((candidate): candidate is string => typeof candidate === "string" && candidate.length > 0);
  if (!secureUrl) throw new Error("The gallery API returned media without a secure URL.");
  return { secureUrl };
}

function normalizeImage(value: unknown): GalleryImage {
  const record = unwrap(value);
  if (!isRecord(record)) throw new Error("The gallery API returned an invalid image.");
  const id = record.id;
  if (typeof id !== "string" && typeof id !== "number") {
    throw new Error("The gallery API returned an image without an ID.");
  }
  return {
    id: String(id),
    albumId: record.albumId === null || record.albumId === undefined
      ? null
      : String(record.albumId),
    albumTitle: optionalString(record.albumTitle, "album title"),
    categoryId: record.categoryId === null || record.categoryId === undefined
      ? null
      : String(record.categoryId),
    categoryName: optionalString(record.categoryName, "category name"),
    title: optionalString(record.title, "image title"),
    caption: optionalString(record.caption, "image caption"),
    description: optionalString(record.description, "image description"),
    altText: optionalString(record.altText, "image alt text"),
    featured: record.featured === true,
    displayOrder: optionalNumber(record.displayOrder),
    status: status(record.status),
    media: normalizeMedia(record.media),
    createdAt: optionalString(record.createdAt, "image creation date"),
  };
}

function normalizeAlbum(value: unknown): GalleryAlbum {
  const record = unwrap(value);
  if (!isRecord(record)) throw new Error("The gallery API returned an invalid album.");
  const id = record.id;
  if (typeof id !== "string" && typeof id !== "number") {
    throw new Error("The gallery API returned an album without an ID.");
  }
  if (!Array.isArray(record.images)) {
    throw new Error("The gallery API returned an invalid album image list.");
  }
  return {
    id: String(id),
    title: requiredString(record.title, "album title"),
    slug: requiredString(record.slug, "album slug"),
    description: optionalString(record.description, "album description"),
    categoryId: record.categoryId === null || record.categoryId === undefined
      ? null
      : String(record.categoryId),
    categoryName: optionalString(record.categoryName, "category name"),
    featured: record.featured === true,
    displayOrder: optionalNumber(record.displayOrder),
    status: status(record.status),
    coverMedia: normalizeMedia(record.coverMedia),
    images: record.images.map(normalizeImage),
    publishedAt: optionalString(record.publishedAt, "album publication date") || null,
    createdAt: optionalString(record.createdAt, "album creation date"),
    updatedAt: optionalString(record.updatedAt, "album update date"),
  };
}

function normalizeCategory(value: unknown): GalleryCategory {
  const record = unwrap(value);
  if (!isRecord(record)) throw new Error("The gallery API returned an invalid category.");
  const id = record.id;
  if (typeof id !== "string" && typeof id !== "number") {
    throw new Error("The gallery API returned a category without an ID.");
  }
  if (typeof record.displayOrder !== "number" || typeof record.active !== "boolean") {
    throw new Error("The gallery API returned invalid category details.");
  }
  return {
    id: String(id),
    name: requiredString(record.name, "category name"),
    slug: requiredString(record.slug, "category slug"),
    description: optionalString(record.description, "category description"),
    displayOrder: record.displayOrder,
    active: record.active,
  };
}

function normalizeVideo(value: unknown): GalleryVideo {
  const record = unwrap(value);
  if (!isRecord(record)) throw new Error("The videos API returned an invalid video.");
  const id = record.id;
  if (typeof id !== "string" && typeof id !== "number") {
    throw new Error("The videos API returned a video without an ID.");
  }
  const youtubeVideoId = requiredString(record.youtubeVideoId, "YouTube video ID");
  const embedUrl = /^[A-Za-z0-9_-]{11}$/.test(youtubeVideoId)
    ? buildYouTubeEmbedUrl(youtubeVideoId)
    : requiredString(record.embedUrl, "video embed URL");
  const publicationDate = optionalString(record.publicationDate, "video publication date");
  return {
    id: String(id),
    youtubeVideoId,
    sourceUrl: requiredString(record.sourceUrl, "video source URL"),
    embedUrl,
    title: optionalString(record.title, "video title"),
    description: optionalString(record.description, "video description"),
    thumbnailUrl: optionalString(record.thumbnailUrl, "video thumbnail URL"),
    publicationDate: publicationDate || null,
    categoryId: record.categoryId === null || record.categoryId === undefined
      ? null
      : String(record.categoryId),
    categoryName: optionalString(record.categoryName, "category name"),
    displayOrder: optionalNumber(record.displayOrder),
    featured: record.featured === true,
    status: status(record.status),
    createdAt: optionalString(record.createdAt, "video creation date"),
  };
}

function normalizePage<T>(
  value: unknown,
  normalize: (record: unknown) => T,
): GalleryPage<T> {
  const page = unwrap(value);
  if (!isRecord(page) || !Array.isArray(page.content)) {
    throw new Error("The gallery API returned an invalid page.");
  }
  const pageNumber = nonnegativeInteger(page.page);
  const size = nonnegativeInteger(page.size);
  const totalElements = nonnegativeInteger(page.totalElements);
  const totalPages = nonnegativeInteger(page.totalPages);
  if (typeof page.first !== "boolean" || typeof page.last !== "boolean") {
    throw new Error("The gallery API returned invalid pagination metadata.");
  }
  return {
    content: page.content.map(normalize),
    page: pageNumber,
    size,
    totalElements,
    totalPages,
    first: page.first,
    last: page.last,
  };
}

function pageQuery(filters: GalleryPageQuery, defaultSize: number) {
  return {
    page: filters.page ?? 0,
    size: filters.size ?? defaultSize,
    sort: filters.sort,
  };
}

async function listPage<T>(
  path: string,
  normalize: (record: unknown) => T,
  query: Record<string, string | number | boolean | undefined>,
  adminRequest = false,
): Promise<GalleryPage<T>> {
  const response = await http.get<unknown>(path, {
    ...(adminRequest ? { apiPrefix: API_PREFIX } : PUBLIC_OPTIONS),
    query,
  });
  return normalizePage(response, normalize);
}

async function listAll<T>(
  path: string,
  normalize: (record: unknown) => T,
  size = PAGE_SIZE,
  adminRequest = false,
): Promise<T[]> {
  const records: T[] = [];
  let pageNumber = 0;
  let totalPages = 1;
  do {
    const response = await http.get<unknown>(path, {
      ...(adminRequest ? { apiPrefix: API_PREFIX } : PUBLIC_OPTIONS),
      query: { page: pageNumber, size, sort: "displayOrder,asc" },
    });
    const result = normalizePage(response, normalize);
    records.push(...result.content);
    totalPages = result.totalPages;
    pageNumber += 1;
  } while (pageNumber < totalPages);
  return records;
}

export const galleryService = {
  async listPublicCategories(): Promise<GalleryCategory[]> {
    const response = await http.get<unknown>("/public/gallery/categories", PUBLIC_OPTIONS);
    const data = unwrap(response);
    if (!Array.isArray(data)) throw new Error("The gallery API returned an invalid category list.");
    return data.map(normalizeCategory);
  },

  async listPublicAlbums(): Promise<GalleryAlbum[]> {
    const albums = await listAll("/public/gallery/albums", normalizeAlbum);
    return albums
      .filter((album) => album.status === "PUBLISHED")
      .map((album) => ({
        ...album,
        images: album.images.filter((image) => image.status === "PUBLISHED"),
      }));
  },

  async listPublicAlbumsPage(filters: GalleryCategoryFilter = {}): Promise<GalleryPage<GalleryAlbum>> {
    const page = await listPage(
      "/public/gallery/albums",
      normalizeAlbum,
      { ...pageQuery(filters, 12), categoryId: filters.categoryId },
    );
    return {
      ...page,
      content: page.content
        .filter((album) => album.status === "PUBLISHED")
        .map((album) => ({
          ...album,
          images: album.images.filter((image) => image.status === "PUBLISHED"),
        })),
    };
  },

  async getPublicAlbumBySlug(slug: string): Promise<GalleryAlbum> {
    const response = await http.get<unknown>(
      `/public/gallery/albums/${encodeURIComponent(slug)}`,
      PUBLIC_OPTIONS,
    );
    const album = normalizeAlbum(response);
    if (album.status !== "PUBLISHED") {
      throw new Error("The gallery API returned an unpublished album.");
    }
    return {
      ...album,
      images: album.images.filter((image) => image.status === "PUBLISHED"),
    };
  },

  async listPublicImages(): Promise<GalleryImage[]> {
    const images = await listAll("/public/gallery/images", normalizeImage);
    return images.filter((image) => image.status === "PUBLISHED");
  },

  async listPublicImagesPage(filters: GalleryImageFilter = {}): Promise<GalleryPage<GalleryImage>> {
    const page = await listPage(
      "/public/gallery/images",
      normalizeImage,
      {
        ...pageQuery(filters, 24),
        albumId: filters.albumId,
        categoryId: filters.categoryId,
        featured: filters.featured,
      },
    );
    return { ...page, content: page.content.filter((image) => image.status === "PUBLISHED") };
  },

  async listPublicVideos(filters: GalleryVideoFilter = {}): Promise<GalleryPage<GalleryVideo>> {
    const page = await listPage(
      "/public/videos",
      normalizeVideo,
      {
        ...pageQuery(filters, 12),
        categoryId: filters.categoryId,
        featured: filters.featured,
      },
    );
    return { ...page, content: page.content.filter((video) => video.status === "PUBLISHED") };
  },

  async getPublicVideo(id: string): Promise<GalleryVideo> {
    const response = await http.get<unknown>(
      `/public/videos/${encodeURIComponent(id)}`,
      PUBLIC_OPTIONS,
    );
    const video = normalizeVideo(response);
    if (video.status !== "PUBLISHED") {
      throw new Error("The videos API returned an unpublished video.");
    }
    return video;
  },

  async listAdminCategories(): Promise<GalleryCategory[]> {
    return this.listPublicCategories();
  },

  async listAdminAlbumsPage(filters: GalleryAdminAlbumFilter = {}): Promise<GalleryPage<GalleryAlbum>> {
    return listPage(
      "/admin/gallery/albums",
      normalizeAlbum,
      {
        ...pageQuery(filters, 20),
        status: filters.status,
        categoryId: filters.categoryId,
      },
      true,
    );
  },

  async listAdminAlbums(): Promise<GalleryAlbum[]> {
    return listAll("/admin/gallery/albums", normalizeAlbum, 100, true);
  },

  async listAdminImagesPage(filters: GalleryAdminImageFilter = {}): Promise<GalleryPage<GalleryImage>> {
    return listPage(
      "/admin/gallery/images",
      normalizeImage,
      {
        ...pageQuery(filters, 24),
        status: filters.status,
        albumId: filters.albumId,
        categoryId: filters.categoryId,
        featured: filters.featured,
      },
      true,
    );
  },

  async listAdminImages(): Promise<GalleryImage[]> {
    return listAll("/admin/gallery/images", normalizeImage, 100, true);
  },

  async listAdminVideosPage(filters: GalleryAdminVideoFilter = {}): Promise<GalleryPage<GalleryVideo>> {
    return listPage(
      "/admin/videos",
      normalizeVideo,
      {
        ...pageQuery(filters, 20),
        status: filters.status,
        categoryId: filters.categoryId,
        featured: filters.featured,
      },
      true,
    );
  },

  async listAdminVideos(): Promise<GalleryVideo[]> {
    return listAll("/admin/videos", normalizeVideo, 100, true);
  },

  async createCategory(payload: GalleryCategoryRequest): Promise<GalleryCategory> {
    const response = await http.post<unknown>("/admin/gallery/categories", payload, { apiPrefix: API_PREFIX });
    return normalizeCategory(response);
  },

  async createAlbum(payload: GalleryAlbumRequest): Promise<GalleryAlbum> {
    const response = await http.post<unknown>("/admin/gallery/albums", payload, { apiPrefix: API_PREFIX });
    return normalizeAlbum(response);
  },

  async updateAlbum(id: string, payload: GalleryAlbumRequest): Promise<GalleryAlbum> {
    const response = await http.put<unknown>(
      `/admin/gallery/albums/${encodeURIComponent(id)}`,
      payload,
      { apiPrefix: API_PREFIX },
    );
    return normalizeAlbum(response);
  },

  async publishAlbum(id: string): Promise<GalleryAlbum> {
    const response = await http.patch<unknown>(
      `/admin/gallery/albums/${encodeURIComponent(id)}/publish`,
      undefined,
      { apiPrefix: API_PREFIX },
    );
    return normalizeAlbum(response);
  },

  async deleteAlbum(id: string): Promise<void> {
    await http.delete<unknown>(`/admin/gallery/albums/${encodeURIComponent(id)}`, { apiPrefix: API_PREFIX });
  },

  async uploadImage(file: File, metadata: GalleryImageMetadataRequest): Promise<GalleryImage> {
    const body = new FormData();
    body.append("file", file);
    body.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
    const response = await http.post<unknown>("/admin/gallery/images", body, { apiPrefix: API_PREFIX });
    return normalizeImage(response);
  },

  async updateImage(id: string, metadata: GalleryImageMetadataRequest): Promise<GalleryImage> {
    const response = await http.put<unknown>(
      `/admin/gallery/images/${encodeURIComponent(id)}`,
      metadata,
      { apiPrefix: API_PREFIX },
    );
    return normalizeImage(response);
  },

  async replaceImage(id: string, file: File, metadata?: GalleryImageMetadataRequest): Promise<GalleryImage> {
    const body = new FormData();
    body.append("file", file);
    if (metadata) {
      body.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
    }
    const response = await http.put<unknown>(
      `/admin/gallery/images/${encodeURIComponent(id)}/replace`,
      body,
      { apiPrefix: API_PREFIX },
    );
    return normalizeImage(response);
  },

  async deleteImage(id: string): Promise<void> {
    await http.delete<unknown>(`/admin/gallery/images/${encodeURIComponent(id)}`, { apiPrefix: API_PREFIX });
  },

  async createVideo(payload: YouTubeVideoRequest): Promise<GalleryVideo> {
    const youtubeUrlOrId = payload.youtubeUrlOrId?.trim();
    if (!youtubeUrlOrId) {
      throw new Error("Enter a YouTube video URL or 11-character video ID.");
    }
    const response = await http.post<unknown>(
      "/admin/videos",
      { ...payload, youtubeUrlOrId: extractYouTubeVideoId(youtubeUrlOrId) },
      { apiPrefix: API_PREFIX },
    );
    return normalizeVideo(response);
  },

  async updateVideo(id: string, payload: YouTubeVideoRequest): Promise<GalleryVideo> {
    const updatePayload = payload.youtubeUrlOrId
      ? { ...payload, youtubeUrlOrId: extractYouTubeVideoId(payload.youtubeUrlOrId) }
      : payload;
    const response = await http.put<unknown>(
      `/admin/videos/${encodeURIComponent(id)}`,
      updatePayload,
      { apiPrefix: API_PREFIX },
    );
    return normalizeVideo(response);
  },

  async setVideoStatus(id: string, nextStatus: GalleryPublicationStatus): Promise<GalleryVideo> {
    const response = await http.patch<unknown>(
      `/admin/videos/${encodeURIComponent(id)}/status`,
      undefined,
      { apiPrefix: API_PREFIX, query: { status: nextStatus } },
    );
    return normalizeVideo(response);
  },

  async setVideoFeatured(id: string, featured: boolean): Promise<GalleryVideo> {
    const response = await http.patch<unknown>(
      `/admin/videos/${encodeURIComponent(id)}/featured`,
      undefined,
      { apiPrefix: API_PREFIX, query: { featured } },
    );
    return normalizeVideo(response);
  },

  async deleteVideo(id: string): Promise<void> {
    await http.delete<unknown>(`/admin/videos/${encodeURIComponent(id)}`, { apiPrefix: API_PREFIX });
  },
};
