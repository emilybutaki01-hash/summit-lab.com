export type GalleryPublicationStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface GalleryMedia {
  secureUrl: string;
}

export interface GalleryCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  active: boolean;
}

export interface GalleryImage {
  id: string;
  albumId: string | null;
  albumTitle?: string;
  categoryId?: string | null;
  categoryName?: string;
  title: string;
  caption: string;
  description: string;
  altText: string;
  featured?: boolean;
  displayOrder?: number;
  status: GalleryPublicationStatus;
  media: GalleryMedia | null;
  createdAt?: string;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  description: string;
  categoryId?: string | null;
  categoryName?: string;
  featured?: boolean;
  displayOrder?: number;
  status: GalleryPublicationStatus;
  coverMedia?: GalleryMedia | null;
  publishedAt?: string | null;
  images: GalleryImage[];
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryVideo {
  id: string;
  youtubeVideoId: string;
  sourceUrl: string;
  embedUrl: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publicationDate: string | null;
  categoryId: string | null;
  categoryName: string;
  displayOrder: number;
  featured: boolean;
  status: GalleryPublicationStatus;
  createdAt?: string;
}

export interface GalleryPage<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface GalleryPageQuery {
  page?: number;
  size?: number;
  sort?: string;
}

export interface GalleryCategoryFilter extends GalleryPageQuery {
  categoryId?: string;
}

export interface GalleryImageFilter extends GalleryPageQuery {
  albumId?: string;
  categoryId?: string;
  featured?: boolean;
}

export interface GalleryVideoFilter extends GalleryPageQuery {
  categoryId?: string;
  featured?: boolean;
}

export interface GalleryAdminAlbumFilter extends GalleryPageQuery {
  status?: GalleryPublicationStatus;
  categoryId?: string;
}

export interface GalleryAdminImageFilter extends GalleryImageFilter {
  status?: GalleryPublicationStatus;
}

export interface GalleryAdminVideoFilter extends GalleryVideoFilter {
  status?: GalleryPublicationStatus;
}

export interface GalleryAlbumRequest {
  title: string;
  description: string;
  categoryId?: string;
  featured: boolean;
  displayOrder: number;
  status: GalleryPublicationStatus;
}

export interface GalleryCategoryRequest {
  name: string;
  description: string;
  displayOrder: number;
  active: boolean;
}

export interface GalleryImageMetadataRequest {
  albumId?: string;
  categoryId?: string;
  title: string;
  caption: string;
  description: string;
  altText: string;
  featured: boolean;
  displayOrder: number;
  status: GalleryPublicationStatus;
}

export interface YouTubeVideoRequest {
  youtubeUrlOrId?: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publicationDate?: string;
  categoryId?: string;
  displayOrder: number;
  featured: boolean;
  status: GalleryPublicationStatus;
}
