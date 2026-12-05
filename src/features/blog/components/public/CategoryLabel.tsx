import { Fragment } from "react";
import type { ArticleSummary } from "../../types";
import { getArticleCategories } from "./article-display";

export function CategoryLabel({
  article,
  variant = "accent",
  fallbackLabel = "Insights",
}: {
  article: ArticleSummary;
  variant?: "accent" | "inverse";
  fallbackLabel?: string;
}) {
  const categories = getArticleCategories(article);
  const className =
    variant === "inverse"
      ? "text-[13px] font-bold text-white"
      : "text-[15px] font-normal text-[#126C39]";

  if (categories.length === 0) {
    return <span className={`uppercase tracking-[0.16em] ${className}`}>{fallbackLabel}</span>;
  }

  return (
    <span className={`flex flex-wrap items-center uppercase tracking-[0.16em] ${className}`}>
      {categories.map((category, index) => (
        <Fragment key={`${category}-${index}`}>
          {index > 0 && (
            <span aria-hidden="true" className="mx-3 h-4 w-px bg-current opacity-70" />
          )}
          <span>{category}</span>
        </Fragment>
      ))}
    </span>
  );
}
