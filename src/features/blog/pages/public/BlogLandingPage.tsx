import { useMemo, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { ArticleList } from "../../components/public/ArticleList";
import { BlogLoadingSkeleton } from "../../components/public/BlogLoadingSkeleton";
import { FeaturedMosaic } from "../../components/public/FeaturedMosaic";
import { SocialLinksBar } from "@/shared/components/SocialLinksBar";
import { usePublicArticles, usePublicFeatured } from "../../hooks/use-articles";
import { usePublicCategories } from "../../hooks/use-blog-taxonomy";

export default function BlogLandingPage() {
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(0);
  const size = 9;

  const featured = usePublicFeatured();
  const categories = usePublicCategories();
  const articles = usePublicArticles({ page, size, categoryId, search });
  const pageInfo = articles.data;
  const pageItems = pageInfo?.content ?? [];
  const defaultListing = page === 0 && !categoryId && !search.trim();

  const pages = useMemo(() => {
    if (!pageInfo) return [];
    return Array.from({ length: pageInfo.totalPages }, (_, index) => index);
  }, [pageInfo]);

  const mosaicArticles = useMemo(() => {
    if (!defaultListing) return [];
    const first = featured.data ?? pageItems[0];
    if (!first) return [];

    const selected = [first];
    for (const article of pageItems) {
      if (selected.length === 3) break;
      if (!selected.some((item) => item.id === article.id)) selected.push(article);
    }
    return selected;
  }, [defaultListing, featured.data, pageItems]);

  const mosaicIds = new Set(mosaicArticles.map((article) => article.id));
  const listItems = defaultListing
    ? pageItems.filter((article) => !mosaicIds.has(article.id))
    : pageItems;
  const isLoading = articles.isLoading || (defaultListing && featured.isLoading);

  function selectCategory(nextCategoryId?: string) {
    setCategoryId(nextCategoryId);
    setPage(0);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(0);
  }

  return (
    <div className="min-h-svh bg-[#F7F8F6] text-[#292D2B]">
      <div className="mx-auto max-w-7xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:px-12">
        <h1 className="sr-only">Insights &amp; Perspectives</h1>
        <SocialLinksBar className="mb-4" />

        {isLoading ? (
          <BlogLoadingSkeleton showMosaic={defaultListing} />
        ) : (
          <>
            <FeaturedMosaic articles={mosaicArticles} />
            {defaultListing && featured.isError && (
              <p role="status" className="mt-3 text-sm text-[#52665A]">
                Featured highlights are unavailable. Showing the latest articles instead.
              </p>
            )}

            <section
              aria-label="Filter articles"
              className="mt-14 flex flex-col gap-6 border-y border-[#DDE2DD] py-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <button
                  type="button"
                  aria-pressed={categoryId === undefined}
                  onClick={() => selectCategory()}
                  className={`text-sm uppercase tracking-[0.12em] transition-colors hover:text-[#126C39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447] ${
                    categoryId === undefined ? "font-semibold text-[#126C39]" : "text-[#454D48]"
                  }`}
                >
                  All articles
                </button>
                {(categories.data ?? []).map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={categoryId === category.id}
                    onClick={() => selectCategory(category.id)}
                    className={`text-sm uppercase tracking-[0.12em] transition-colors hover:text-[#126C39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447] ${
                      categoryId === category.id
                        ? "font-semibold text-[#126C39]"
                        : "text-[#454D48]"
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>

              <form
                role="search"
                aria-label="Search articles"
                className="flex w-full items-center gap-2 sm:w-auto"
                onSubmit={submitSearch}
              >
                <label htmlFor="blog-search" className="sr-only">
                  Search articles
                </label>
                <input
                  id="blog-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search articles"
                  className="w-full bg-transparent py-2 text-sm text-[#292D2B] outline-none placeholder:text-[#69736C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447] sm:w-52"
                />
                <button
                  type="submit"
                  aria-label="Submit article search"
                  className="inline-flex size-9 shrink-0 items-center justify-center text-[#126C39] transition-colors hover:text-[#168447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]"
                >
                  <Search aria-hidden="true" className="size-5" />
                </button>
              </form>
            </section>

            {categories.isError && (
              <p role="status" className="mt-3 text-sm text-[#52665A]">
                Category filters are temporarily unavailable.
              </p>
            )}

            {articles.isError ? (
              <p role="alert" className="mt-10 text-center text-[#8A2626]">
                Unable to load articles. Please try again.
              </p>
            ) : listItems.length > 0 ? (
              <div className="mt-3">
                <ArticleList articles={listItems} />
              </div>
            ) : mosaicArticles.length === 0 ? (
              <p className="mt-10 text-center text-[#52665A]">
                No articles match your criteria.
              </p>
            ) : null}

            {pageInfo && pageInfo.totalPages > 1 && !articles.isError && (
              <nav aria-label="Article pages" className="mt-10 flex flex-wrap items-center justify-center gap-5">
                <button
                  type="button"
                  disabled={pageInfo.first}
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                  className="text-sm font-medium text-[#126C39] hover:underline disabled:cursor-not-allowed disabled:text-[#9AA39D]"
                >
                  Previous
                </button>
                {pages
                  .slice(Math.max(0, page - 2), Math.min(pages.length, page + 3))
                  .map((pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      aria-current={pageNumber === page ? "page" : undefined}
                      onClick={() => setPage(pageNumber)}
                      className={`min-w-6 text-sm ${
                        pageNumber === page
                          ? "font-semibold text-[#126C39]"
                          : "text-[#454D48] hover:text-[#126C39]"
                      }`}
                    >
                      {pageNumber + 1}
                    </button>
                  ))}
                <button
                  type="button"
                  disabled={pageInfo.last}
                  onClick={() => setPage((current) => current + 1)}
                  className="text-sm font-medium text-[#126C39] hover:underline disabled:cursor-not-allowed disabled:text-[#9AA39D]"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
