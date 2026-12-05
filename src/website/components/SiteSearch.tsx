import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { ArrowRight, LoaderCircle, Search, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { routes } from "@/config/routes.config";
import { blogService } from "@/features/blog/api/blog-service";
import { consultingService } from "@/features/consulting/api/consulting-service";
import type { ConsultingService } from "@/features/consulting/types";
import { surveyService } from "@/features/surveys/api/survey-service";
import type { SurveySummary } from "@/features/surveys/types";
import { trainingsService } from "@/features/trainings/api/trainings-service";
import type { Training } from "@/features/trainings/types";

type SearchResult = {
  title: string;
  description: string;
  category: string;
  href: string;
  external?: boolean;
};

const MAX_VISIBLE_RESULTS = 8;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes. Set to 0 to disable caching.

const staticPages: SearchResult[] = [
  {
    title: "About Summit Lab",
    description: "Our organisation, mission, and approach to building skills and strengthening organisations.",
    category: "About",
    href: routes.about,
  },
  {
    title: "Services",
    description: "Professional training, business consultancy, research and insight services.",
    category: "Services",
    href: routes.services,
  },
  {
    title: "Gallery",
    description: "Photographs, videos and albums from Summit Lab programmes and activities.",
    category: "Gallery",
    href: routes.gallery,
  },
  {
    title: "Training programmes",
    description: "Professional development, practical learning, upcoming programmes, and training enquiries.",
    category: "Training",
    href: routes.trainings,
  },
  {
    title: "Consultancy services",
    description: "Business consultancy, human resources, research, and organisational improvement services.",
    category: "Consultancy",
    href: routes.consultancy,
  },
  {
    title: "Research and surveys",
    description: "Research services, business intelligence, public surveys, and published findings.",
    category: "Research",
    href: routes.publicSurveys,
  },
  {
    title: "Insights and perspectives",
    description: "Articles, research, and practical knowledge for better decisions and stronger organisations.",
    category: "Blog",
    href: routes.blog,
  },
  {
    title: "Our partners",
    description: "Organisations Summit Lab has worked with.",
    category: "Partners",
    href: routes.partners,
  },
  {
    title: "Contact Summit Lab",
    description: "Get in touch about training, consultancy, coaching, or research.",
    category: "Contact",
    href: routes.contact,
  },
];

/* ------------------------------------------------------------------ */
/* Caching (avoids refetching the same public lists on every search)   */
/* ------------------------------------------------------------------ */

const sourceCache = new Map<string, { expiresAt: number; promise: Promise<unknown> }>();

function loadCached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = sourceCache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.promise as Promise<T>;

  const promise = loader();
  sourceCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, promise });
  // Never cache failures, so the next search retries.
  promise.catch(() => {
    if (sourceCache.get(key)?.promise === promise) sourceCache.delete(key);
  });
  return promise;
}

/* ------------------------------------------------------------------ */
/* Matching and ranking                                                */
/* ------------------------------------------------------------------ */

function matchesQuery(query: string, text: string) {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/);
  const searchableText = text.toLocaleLowerCase();
  return terms.every((term) => searchableText.includes(term));
}

/** Lower is better. */
function getRelevance(query: string, result: SearchResult) {
  const phrase = query.toLocaleLowerCase().trim();
  const terms = phrase.split(/\s+/);
  const title = result.title.toLocaleLowerCase();
  const description = result.description.toLocaleLowerCase();

  if (title.includes(phrase)) return 0; // exact phrase in title
  if (terms.every((term) => title.includes(term))) return 1; // all terms in title
  if (terms.some((term) => title.includes(term))) return 2; // some terms in title, rest elsewhere
  if (terms.every((term) => description.includes(term))) return 3; // description only
  return 4; // matched elsewhere (e.g. blog body text)
}

function rankResults(query: string, results: SearchResult[]) {
  // Array.prototype.sort is stable, so equal scores keep their original order.
  return results
    .map((result) => ({ result, score: getRelevance(query, result) }))
    .sort((a, b) => a.score - b.score)
    .map(({ result }) => result);
}

/* ------------------------------------------------------------------ */
/* Data loading                                                        */
/* ------------------------------------------------------------------ */

async function listPublicConsultingServices(): Promise<ConsultingService[]> {
  const firstPage = await consultingService.listPublicServices({ page: 0, size: 100 });
  if (!Number.isInteger(firstPage.totalPages) || firstPage.totalPages < 0) {
    throw new Error("The consultancy services response contained invalid pagination data.");
  }

  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(firstPage.totalPages - 1, 0) }, (_, index) =>
      consultingService.listPublicServices({ page: index + 1, size: 100 }),
    ),
  );
  return [firstPage, ...remainingPages].flatMap((page) => page.content);
}

function getTrainingResults(query: string, trainings: Training[]): SearchResult[] {
  return trainings
    .filter((training) => training.status === "PUBLISHED")
    .filter((training) =>
      matchesQuery(
        query,
        `${training.title} ${training.shortDescription} ${training.description} ${training.categoryName} ${training.objectives} ${training.learningOutcomes}`,
      ),
    )
    .map((training) => ({
      title: training.title,
      description: training.shortDescription || training.description,
      category: "Training",
      href: `${routes.trainings}#training-${encodeURIComponent(training.id)}`,
    }));
}

function getConsultingResults(query: string, services: ConsultingService[]): SearchResult[] {
  return services
    .filter((service) => service.published)
    .filter((service) =>
      matchesQuery(
        query,
        `${service.title} ${service.categoryName ?? ""} ${service.summary ?? ""} ${service.description} ${service.objectives ?? ""} ${service.scope ?? ""}`,
      ),
    )
    .map((service) => ({
      title: service.title,
      description: service.summary || service.description,
      category: service.categoryName || "Consultancy",
      href: routes.consultancyServiceFor(service.slug),
    }));
}

function getSurveyResults(query: string, surveys: SurveySummary[]): SearchResult[] {
  return surveys
    .filter(
      (survey): survey is SurveySummary & { publicParticipationUrl: string } =>
        survey.status === "PUBLISHED" && Boolean(survey.publicParticipationUrl),
    )
    .filter((survey) =>
      matchesQuery(
        query,
        `${survey.title} ${survey.description ?? ""} ${survey.purposeObjectives ?? ""} ${survey.departmentName ?? ""}`,
      ),
    )
    .map((survey) => ({
      title: survey.title,
      description: survey.description || survey.purposeObjectives || "Take part in this public Summit Lab survey.",
      category: "Public survey",
      href: survey.publicParticipationUrl,
      external: true,
    }));
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function SiteSearch({ mobile = false }: { mobile?: boolean }) {
  const inputId = useId();
  const location = useLocation();
  const rootRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const searchIdRef = useRef(0);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchState, setSearchState] = useState<"idle" | "searching" | "complete">("idle");
  const [failedSources, setFailedSources] = useState<string[]>([]);

  const isOpen = searchState === "complete";

  function closeResults() {
    setSearchState((current) => (current === "complete" ? "idle" : current));
  }

  // Close results when clicking/tapping outside, or pressing Escape.
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setSearchState("idle");
      }
    }

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      const focusWasInside = rootRef.current?.contains(document.activeElement);
      setSearchState("idle");
      if (focusWasInside) inputRef.current?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Invalidate pending searches and close results whenever the route changes.
  useEffect(() => {
    searchIdRef.current += 1;
    setSearchState("idle");
    setResults([]);
    setFailedSources([]);
  }, [location.pathname, location.search, location.hash, location.key]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchTerm = query.trim();
    if (!searchTerm) return;

    const searchId = ++searchIdRef.current;
    setSearchState("searching");
    setResults([]);
    setFailedSources([]);

    const [trainingResult, consultingResult, blogResult, surveyResult] = await Promise.allSettled([
      loadCached("trainings", () => trainingsService.listPublic()),
      loadCached("consulting", listPublicConsultingServices),
      blogService.publicList({ page: 0, size: 20, search: searchTerm }),
      loadCached("surveys", () => surveyService.publicList()),
    ]);

    // Ignore this response if a newer search started or the query was cleared.
    if (searchId !== searchIdRef.current) return;

    const failures: string[] = [];
    const liveResults: SearchResult[] = [];

    function recordFailure(label: string, reason: unknown) {
      console.error(`[SiteSearch] ${label} search failed:`, reason);
      failures.push(label);
    }

    if (trainingResult.status === "fulfilled") {
      liveResults.push(...getTrainingResults(searchTerm, trainingResult.value));
    } else {
      recordFailure("Training", trainingResult.reason);
    }

    if (consultingResult.status === "fulfilled") {
      liveResults.push(...getConsultingResults(searchTerm, consultingResult.value));
    } else {
      recordFailure("Consultancy", consultingResult.reason);
    }

    if (blogResult.status === "fulfilled") {
      liveResults.push(
        ...blogResult.value.content.map((article) => ({
          title: article.title,
          description: article.excerpt || article.categoryName || "Read this Summit Lab article.",
          category: article.categoryName || "Article",
          href: `${routes.blog}/${encodeURIComponent(article.slug)}`,
        })),
      );
    } else {
      recordFailure("Articles", blogResult.reason);
    }

    if (surveyResult.status === "fulfilled") {
      const { data } = surveyResult.value;
      if (!Array.isArray(data)) {
        recordFailure("Surveys", new Error("The public survey response was invalid."));
      } else {
        liveResults.push(...getSurveyResults(searchTerm, data));
      }
    } else {
      recordFailure("Surveys", surveyResult.reason);
    }

    const pageResults = staticPages.filter((page) =>
      matchesQuery(searchTerm, `${page.title} ${page.description}`),
    );

    // Pages go first so they win ties against individual items with the same score.
    setResults(rankResults(searchTerm, [...pageResults, ...liveResults]));
    setFailedSources(failures);
    setSearchState("complete");
  }

  function resetSearch() {
    searchIdRef.current += 1; // invalidate any in-flight search
    setQuery("");
    setResults([]);
    setFailedSources([]);
    setSearchState("idle");
  }

  function handleClear() {
    resetSearch();
    inputRef.current?.focus();
  }

  function getResultLinks() {
    return Array.from(
      resultsRef.current?.querySelectorAll<HTMLElement>("[data-search-result]") ?? [],
    );
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && isOpen) {
      const [first] = getResultLinks();
      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function handleResultsKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    const links = getResultLinks();
    const index = links.findIndex((link) => link === document.activeElement);
    event.preventDefault();

    if (event.key === "ArrowDown") {
      links[Math.min(index + 1, links.length - 1)]?.focus();
    } else if (index <= 0) {
      inputRef.current?.focus();
    } else {
      links[index - 1]?.focus();
    }
  }

  const visibleResults = results.slice(0, MAX_VISIBLE_RESULTS);
  const hasMore = results.length > visibleResults.length;
  const isSearching = searchState === "searching";

  const resultLinkClassName =
    "group flex min-h-16 items-center justify-between gap-4 border-b border-[#E5EAE6] px-4 py-3 last:border-0 hover:bg-[#F3F8F4] focus-visible:bg-[#F3F8F4] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#168447]";

  return (
    <section
      ref={rootRef}
      aria-label="Search Summit Lab"
      className={mobile ? "relative w-full" : "relative z-[60] w-[195px]"}
    >
      <form role="search" aria-label="Search Summit Lab" onSubmit={handleSubmit}>
        <label htmlFor={inputId} className="sr-only">
          Search public Summit Lab content
        </label>
        <div
          className={`flex items-center rounded-md border border-[#DDE4DE] bg-white px-2 transition-colors focus-within:border-[#168447] ${
            mobile ? "h-11 w-full" : "h-10 w-full"
          }`}
        >
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              searchIdRef.current += 1;
              setSearchState("idle");
              setResults([]);
              setFailedSources([]);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search..."
            maxLength={120}
            required
            disabled={isSearching}
            className="min-w-0 w-full flex-1 bg-transparent text-sm text-[#292D2B] outline-none placeholder:text-[#69736C] focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />

          {query && (
            <button
              type="button"
              onClick={handleClear}
              disabled={isSearching}
              aria-label="Clear search"
              className="flex size-8 shrink-0 items-center justify-center rounded text-[#69736C] hover:bg-[#F3F8F4] hover:text-[#292D2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447] disabled:opacity-50"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}

          <button
            type="submit"
            disabled={isSearching}
            aria-label="Search"
            className="flex size-8 shrink-0 items-center justify-center rounded text-[#168447] hover:bg-[#F3F8F4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447] disabled:cursor-wait disabled:opacity-70"
          >
            {isSearching ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Search aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
      </form>

      {isSearching && (
        <p role="status" className="mt-3 text-sm font-medium text-[#52665A]">
          Searching Summit Lab content...
        </p>
      )}

      {isOpen && (
        <div
          ref={resultsRef}
          aria-live="polite"
          onKeyDown={handleResultsKeyDown}
          className={`z-[70] max-h-80 overflow-y-auto rounded-lg border border-[#DDE4DE] bg-white text-[#292D2B] shadow-xl ${
            mobile
              ? "relative mt-2 w-full"
              : "absolute right-0 top-full mt-2 w-[min(90vw,24rem)]"
          }`}
        >
          {failedSources.length > 0 && (
            <p role="alert" className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Some results couldn&apos;t be loaded ({failedSources.join(", ")}). Please try again.
            </p>
          )}

          {visibleResults.length === 0 ? (
            <p className="px-4 py-5 text-sm text-[#52665A]">
              No results found for <strong>{query.trim()}</strong>. Try another search.
            </p>
          ) : (
            <>
              <p className="border-b border-[#E5EAE6] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#52665A]">
                {hasMore
                  ? `Showing ${visibleResults.length} of ${results.length} results`
                  : `${results.length} ${results.length === 1 ? "result" : "results"}`}
              </p>
              <ul>
                {visibleResults.map((result, index) => (
                  <li key={`${result.category}-${result.href}-${index}`}>
                    {result.external ? (
                      <a
                        href={result.href}
                        data-search-result
                        onClick={closeResults}
                        className={resultLinkClassName}
                      >
                        <SearchResultContent result={result} />
                      </a>
                    ) : (
                      <Link
                        to={result.href}
                        data-search-result
                        onClick={closeResults}
                        className={resultLinkClassName}
                      >
                        <SearchResultContent result={result} />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
              {hasMore && (
                <p className="border-t border-[#E5EAE6] px-4 py-2 text-xs text-[#52665A]">
                  More matches available. Try a more specific search to narrow them down.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

function SearchResultContent({ result }: { result: SearchResult }) {
  return (
    <>
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wide text-[#168447]">
          {result.category}
        </span>
        <span className="mt-1 block font-semibold">{result.title}</span>
        <span className="mt-0.5 block line-clamp-2 text-sm text-[#52665A]">
          {result.description}
        </span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="size-4 shrink-0 text-[#168447] transition-transform group-hover:translate-x-1"
      />
    </>
  );
}