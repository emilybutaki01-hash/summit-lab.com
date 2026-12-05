import { Link } from "react-router-dom";
import type { ArticleSummary } from "../../types";
import { CategoryLabel } from "./CategoryLabel";
import { getArticleHref } from "./article-display";
import { ArticleThumbnail } from "./ArticleThumbnail";

export function FeaturedCard({
  article,
  size,
  className = "",
}: {
  article: ArticleSummary;
  size: "large" | "small";
  className?: string;
}) {
  const categoryPosition = size === "large" ? "top-8 lg:top-12" : "top-7";
  const titleClassName =
    size === "large"
      ? "line-clamp-2 text-3xl font-medium leading-[1.3] tracking-wide text-white sm:text-4xl"
      : "line-clamp-3 text-[22px] font-medium leading-[1.3] tracking-wide text-white";

  return (
    <Link
      to={getArticleHref(article.slug)}
      className={`group relative isolate block min-h-[320px] overflow-hidden bg-[#183B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447] sm:min-h-[380px] lg:min-h-0 ${className}`}
    >
      <ArticleThumbnail
        article={article}
        className="absolute inset-0"
        loading="eager"
        fallbackLabel=""
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-black/50 transition-colors duration-200 group-hover:bg-black/60"
      />
      <span className={`absolute left-6 ${categoryPosition}`}>
        <CategoryLabel article={article} variant="inverse" fallbackLabel="Insights" />
      </span>
      <div className="absolute bottom-7 left-4 right-5 text-white sm:left-6">
        <h2 className={titleClassName}>
          {article.title}
        </h2>
      </div>
    </Link>
  );
}
