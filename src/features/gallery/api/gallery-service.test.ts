import { afterEach, describe, expect, it, vi } from "vitest";
import { http } from "@/services/api/client";
import { galleryService } from "./gallery-service";

afterEach(() => vi.restoreAllMocks());

const publicOptions = {
  apiPrefix: "/api/v1",
  skipAuthRefresh: true,
  skipSessionHandling: true,
};

const image = {
  id: "image-1",
  albumId: "album-1",
  title: "Workshop",
  caption: "Participants at work",
  description: "A training workshop",
  altText: "Workshop participants",
  status: "PUBLISHED",
  media: { secureUrl: "https://cdn.example/workshop.jpg" },
};

function page(content: unknown[], totalPages = 1, pageNumber = 0) {
  return {
    data: {
      content,
      page: pageNumber,
      size: 100,
      totalElements: content.length,
      totalPages,
      first: pageNumber === 0,
      last: pageNumber === totalPages - 1,
    },
  };
}

describe("galleryService", () => {
  it("uses the public albums endpoint and filters unpublished albums and images", async () => {
    const get = vi.spyOn(http, "get")
      .mockResolvedValueOnce(page([
        {
          id: "album-1",
          title: "Workshops",
          slug: "workshops",
          description: "Summit Lab events",
          status: "PUBLISHED",
          images: [
            image,
            { ...image, id: "draft-image", status: "DRAFT" },
          ],
        },
        {
          id: "draft-album",
          title: "Private album",
          slug: "private-album",
          description: "",
          status: "DRAFT",
          images: [],
        },
      ]) as never);

    const albums = await galleryService.listPublicAlbums();

    expect(get).toHaveBeenCalledWith("/public/gallery/albums", {
      ...publicOptions,
      query: { page: 0, size: 100, sort: "displayOrder,asc" },
    });
    expect(albums).toHaveLength(1);
    expect(albums[0].images.map((item) => item.id)).toEqual(["image-1"]);
    expect(albums[0].images[0].media?.secureUrl).toBe("https://cdn.example/workshop.jpg");
  });

  it("loads every public album page without exposing archived albums", async () => {
    const get = vi.spyOn(http, "get")
      .mockResolvedValueOnce(page([{
        id: "album-1",
        title: "First",
        slug: "first",
        description: "",
        status: "PUBLISHED",
        images: [],
      }], 2, 0) as never)
      .mockResolvedValueOnce(page([{
        id: "album-2",
        title: "Second",
        slug: "second",
        description: "",
        status: "ARCHIVED",
        images: [],
      }], 2, 1) as never);

    const albums = await galleryService.listPublicAlbums();

    expect(get).toHaveBeenCalledTimes(2);
    expect(get).toHaveBeenNthCalledWith(2, "/public/gallery/albums", {
      ...publicOptions,
      query: { page: 1, size: 100, sort: "displayOrder,asc" },
    });
    expect(albums.map((album) => album.id)).toEqual(["album-1"]);
  });

  it("returns only published images with secure backend URLs", async () => {
    vi.spyOn(http, "get").mockResolvedValue(page([
      image,
      { ...image, id: "archived-image", status: "ARCHIVED" },
    ]) as never);

    await expect(galleryService.listPublicImages()).resolves.toMatchObject([
      { id: "image-1", media: { secureUrl: "https://cdn.example/workshop.jpg" } },
    ]);
  });

  it("uses the public image page and returns only published images", async () => {
    const get = vi.spyOn(http, "get").mockResolvedValue(page([
      image,
      { ...image, id: "draft-image", status: "DRAFT" },
      { ...image, id: "archived-image", status: "ARCHIVED" },
    ]) as never);

    await expect(galleryService.listPublicImagesPage()).resolves.toMatchObject({
      content: [{ id: "image-1", media: { secureUrl: "https://cdn.example/workshop.jpg" } }],
      page: 0,
      size: 100,
    });
    expect(get).toHaveBeenCalledWith("/public/gallery/images", {
      ...publicOptions,
      query: {
        page: 0,
        size: 24,
        sort: undefined,
        albumId: undefined,
        categoryId: undefined,
        featured: undefined,
      },
    });
  });

  it("requests filtered public album pages with the contract default size", async () => {
    const get = vi.spyOn(http, "get").mockResolvedValue(page([{
      id: "album-1",
      title: "Workshops",
      slug: "workshops",
      description: "",
      status: "PUBLISHED",
      images: [],
    }]) as never);

    await galleryService.listPublicAlbumsPage({ categoryId: "category-1", page: 2 });

    expect(get).toHaveBeenCalledWith("/public/gallery/albums", {
      ...publicOptions,
      query: { page: 2, size: 12, sort: undefined, categoryId: "category-1" },
    });
  });

  it("uses the album slug for public album detail lookups", async () => {
    const get = vi.spyOn(http, "get").mockResolvedValue({
      data: {
        id: "album-1",
        title: "Workshops",
        slug: "workshops & events",
        description: "",
        status: "PUBLISHED",
        images: [image],
      },
    } as never);

    const album = await galleryService.getPublicAlbumBySlug("workshops & events");

    expect(get).toHaveBeenCalledWith("/public/gallery/albums/workshops%20%26%20events", publicOptions);
    expect(album.images).toHaveLength(1);
  });

  it("sends the featured flag as a query parameter", async () => {
    const patch = vi.spyOn(http, "patch").mockResolvedValue({
      data: {
        id: "video-1",
        youtubeVideoId: "abc123",
        sourceUrl: "https://youtube.com/watch?v=abc123",
        embedUrl: "https://youtube.com/embed/abc123",
        title: "Summit video",
        description: "",
        thumbnailUrl: "",
        publicationDate: null,
        categoryId: null,
        categoryName: "",
        displayOrder: 0,
        featured: true,
        status: "PUBLISHED",
      },
    } as never);

    await galleryService.setVideoFeatured("video-1", true);

    expect(patch).toHaveBeenCalledWith("/admin/videos/video-1/featured", undefined, {
      apiPrefix: "/api/v1",
      query: { featured: true },
    });
  });

  it("extracts a valid YouTube ID from a full link before sending it to the API", async () => {
    const post = vi.spyOn(http, "post").mockResolvedValue({
      data: {
        id: "video-1",
        youtubeVideoId: "abcdefghijk",
        sourceUrl: "https://youtube.com/watch?v=abcdefghijk",
        embedUrl: "https://youtube.com/embed/abcdefghijk",
        title: "Summit video",
        description: "",
        thumbnailUrl: "",
        publicationDate: null,
        categoryId: null,
        categoryName: "",
        displayOrder: 0,
        featured: false,
        status: "DRAFT",
      },
    } as never);

    await galleryService.createVideo({
      youtubeUrlOrId: "https://www.youtube.com/watch?v=abcdefghijk&t=60",
      title: "Summit video",
      description: "",
      thumbnailUrl: "",
      displayOrder: 0,
      featured: false,
      status: "DRAFT",
    });

    expect(post).toHaveBeenCalledWith("/admin/videos", expect.objectContaining({
      youtubeUrlOrId: "abcdefghijk",
    }), { apiPrefix: "/api/v1" });
  });

  it("rejects malformed YouTube links before making an admin API request", async () => {
    const post = vi.spyOn(http, "post");

    await expect(galleryService.createVideo({
      youtubeUrlOrId: "https://www.youtube.com/watch?v=too-short",
      title: "Invalid video",
      description: "",
      thumbnailUrl: "",
      displayOrder: 0,
      featured: false,
      status: "DRAFT",
    })).rejects.toThrow("Enter a valid YouTube video URL or 11-character video ID.");

    expect(post).not.toHaveBeenCalled();
  });
});
