import type { ArticleSummary } from "../../types";
import { getArticleCategories } from "./article-display";

export function ArticleThumbnail({
  article,
  className,
  loading = "lazy",
  fallbackLabel,
}: {
  article: ArticleSummary;
  className: string;
  loading?: "eager" | "lazy";
  fallbackLabel?: string;
}) {
  const label = fallbackLabel ?? (getArticleCategories(article).join(" · ") || "Summit Lab");

  return (
    <div aria-hidden="true" className={`overflow-hidden ${className}`}>
      {article.coverImageUrl ? (
        <img
          src={article.coverImageUrl}
          alt=""
          loading={loading}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#183B2B] px-5 text-center">
          {label && (
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
