import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { routes } from "@/config/routes.config";
import { galleryService } from "@/features/gallery/api/gallery-service";
import type {
  GalleryAlbum,
  GalleryCategory,
  GalleryImage,
  GalleryPage as GalleryPageData,
  GalleryVideo,
} from "@/features/gallery/types";

type GallerySection = "albums" | "images" | "videos";

export default function GalleryPage() {
  const { slug } = useParams<{ slug: string }>();
  return slug ? <GalleryAlbumDetail slug={slug} /> : <GalleryIndex />;
}

function GalleryIndex() {
  const [section, setSection] = useState<GallerySection>("images");
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [albumsPage, setAlbumsPage] = useState<GalleryPageData<GalleryAlbum> | null>(null);
  const [imagesPage, setImagesPage] = useState<GalleryPageData<GalleryImage> | null>(null);
  const [videosPage, setVideosPage] = useState<GalleryPageData<GalleryVideo> | null>(null);
  const [pageNumbers, setPageNumbers] = useState({ albums: 0, images: 0, videos: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    galleryService.listPublicCategories()
      .then((result) => {
        if (active) {
          setCategories(result);
          setCategoriesLoaded(true);
        }
      })
      .catch((cause: unknown) => {
        // Categories are an optional filter. A category failure must not
        // prevent published images, albums, or videos from being displayed.
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) {
          setCategoriesLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!categoriesLoaded) return;
    let active = true;
    setLoading(true);
    setError("");
    const loadPage = async () => {
      if (section === "albums") {
        const result = await galleryService.listPublicAlbumsPage({
          categoryId: categoryId || undefined,
          page: pageNumbers.albums,
        });
        if (active) setAlbumsPage(result);
      } else if (section === "images") {
        const result = await galleryService.listPublicImagesPage({
          categoryId: categoryId || undefined,
          page: pageNumbers.images,
        });
        if (active) setImagesPage(result);
      } else {
        const result = await galleryService.listPublicVideos({
          categoryId: categoryId || undefined,
          page: pageNumbers.videos,
        });
        if (active) setVideosPage(result);
      }
    };

    void loadPage()
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load gallery content.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categoriesLoaded, categoryId, pageNumbers, section]);

  function selectSection(next: GallerySection) {
    setSection(next);
  }

  function changePage(nextPage: number) {
    setPageNumbers((current) => ({ ...current, [section]: nextPage }));
  }

  return (
    <main className="min-h-screen bg-white text-[#292D2B]">
      <header className="bg-[#1D2220] px-5 py-16 text-white sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A5CE39]">
            Summit Lab
          </p>
          <h1 className="page-title mt-3 font-sans font-light uppercase text-white">Gallery</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80">
            Highlights and moments from Summit Lab programmes and events.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-14 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <nav aria-label="Gallery content" className="flex flex-wrap gap-2">
            {(["albums", "images", "videos"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={section === item}
                onClick={() => selectSection(item)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium capitalize ${
                  section === item
                    ? "border-[#183B2B] bg-[#183B2B] text-white"
                    : "border-[#DFE8E0] bg-white text-[#183B2B]"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
          <label className="text-sm font-medium">
            Category
            <select
              aria-label="Filter by category"
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setPageNumbers({ albums: 0, images: 0, videos: 0 });
              }}
              className="ml-2 h-10 min-w-44 rounded-lg border border-[#DFE8E0] bg-white px-3"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <p role="status" className="text-sm text-[#52665A]">Loading gallery...</p>
        ) : error ? (
          <p role="alert" className="text-sm text-red-700">{error}</p>
        ) : (
          <>
            {section === "albums" && (
              <AlbumList albums={albumsPage?.content ?? []} />
            )}
            {section === "images" && (
              <ImageList images={imagesPage?.content ?? []} />
            )}
            {section === "videos" && (
              <VideoList videos={videosPage?.content ?? []} />
            )}
            <GalleryPagination
              page={section === "albums" ? albumsPage : section === "images" ? imagesPage : videosPage}
              onPageChange={changePage}
            />
          </>
        )}
      </div>
    </main>
  );
}

function AlbumList({ albums }: { albums: GalleryAlbum[] }) {
  if (!albums.length) return <EmptyGalleryMessage />;
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {albums.map((album) => (
        <article key={album.id} className="rounded-xl border border-[#DFE8E0] bg-white p-5">
          <p className="text-xs font-medium text-[#52665A]">{album.categoryName || "Gallery album"}</p>
          <h2 className="mt-2 font-serif text-xl text-[#183B2B]">{album.title}</h2>
          {album.description && (
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#52665A]">{album.description}</p>
          )}
          <Link
            to={routes.galleryAlbumFor(album.slug)}
            className="mt-4 inline-block text-sm font-semibold text-[#183B2B] underline underline-offset-4"
          >
            View album ({album.images.length} {album.images.length === 1 ? "image" : "images"})
          </Link>
        </article>
      ))}
    </div>
  );
}

function ImageList({ images }: { images: GalleryImage[] }) {
  if (!images.length) return <EmptyGalleryMessage />;
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {images.map((image) => <GalleryImageCard key={image.id} image={image} />)}
    </div>
  );
}

function VideoList({ videos }: { videos: GalleryVideo[] }) {
  if (!videos.length) return <EmptyGalleryMessage />;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {videos.map((video) => (
        <article key={video.id} className="overflow-hidden border-t border-[#DFE8E0] bg-white">
          <iframe
            src={video.embedUrl}
            title={video.title || "Summit Lab video"}
            className="aspect-video w-full"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
          <div className="p-4">
            <h2 className="font-semibold text-[#183B2B]">{video.title || "Summit Lab video"}</h2>
            {video.description && (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#52665A]">{video.description}</p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

function GalleryAlbumDetail({ slug }: { slug: string }) {
  const [album, setAlbum] = useState<GalleryAlbum | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    galleryService.getPublicAlbumBySlug(slug)
      .then((result) => {
        if (active) setAlbum(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load this album.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <main className="min-h-screen bg-white px-5 py-12 text-[#292D2B] sm:px-8 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <Link to={routes.gallery} className="text-sm font-semibold text-[#183B2B] underline underline-offset-4">
          Back to gallery
        </Link>
        {loading ? (
          <p role="status" className="mt-8 text-sm text-[#52665A]">Loading album...</p>
        ) : error ? (
          <p role="alert" className="mt-8 text-sm text-red-700">{error}</p>
        ) : album ? (
          <section className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52665A]">
              {album.categoryName || "Gallery album"}
            </p>
            <h1 className="page-title mt-2 font-sans font-light uppercase text-[#183B2B]">{album.title}</h1>
            {album.description && (
              <p className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-[#52665A]">
                {album.description}
              </p>
            )}
            {album.images.length ? (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {album.images.map((image) => <GalleryImageCard key={image.id} image={image} />)}
              </div>
            ) : (
              <p className="mt-8 text-sm text-[#52665A]">No published images in this album.</p>
            )}
          </section>
        ) : <EmptyGalleryMessage />}
      </div>
    </main>
  );
}

function GalleryImageCard({ image }: { image: GalleryImage }) {
  if (!image.media?.secureUrl) {
    return (
      <figure className="border-t border-[#DFE8E0] bg-white p-4 text-sm text-[#52665A]">
        Image unavailable
      </figure>
    );
  }
  const altText = image.altText || image.title || image.caption || "Summit Lab gallery image";

  return (
    <figure className="group overflow-hidden border-t border-[#DFE8E0] bg-white">
      <img
        src={image.media.secureUrl}
        alt={altText}
        className="aspect-[4/3] w-full object-cover"
        loading="lazy"
      />
      {(image.title || image.caption) && (
        <figcaption className="p-4">
          {image.title && <p className="font-semibold text-[#183B2B]">{image.title}</p>}
          {image.caption && <p className="mt-1 text-sm leading-5 text-[#52665A]">{image.caption}</p>}
        </figcaption>
      )}
    </figure>
  );
}

function GalleryPagination({
  page,
  onPageChange,
}: {
  page: Pick<GalleryPageData<unknown>, "page" | "totalPages"> | null;
  onPageChange: (page: number) => void;
}) {
  if (!page || page.totalPages <= 1) return null;
  return (
    <nav aria-label="Gallery pages" className="flex items-center justify-center gap-4">
      <button
        type="button"
        disabled={page.page === 0}
        onClick={() => onPageChange(page.page - 1)}
        className="rounded-lg border border-[#DFE8E0] bg-white px-4 py-2 text-sm disabled:opacity-50"
      >
        Previous
      </button>
      <span className="text-sm text-[#52665A]">Page {page.page + 1} of {page.totalPages}</span>
      <button
        type="button"
        disabled={page.page >= page.totalPages - 1}
        onClick={() => onPageChange(page.page + 1)}
        className="rounded-lg border border-[#DFE8E0] bg-white px-4 py-2 text-sm disabled:opacity-50"
      >
        Next
      </button>
    </nav>
  );
}

function EmptyGalleryMessage() {
  return (
    <p className="py-10 text-center text-sm text-[#52665A]">
      No published gallery content is available yet.
    </p>
  );
}
