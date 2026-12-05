import type { ArticleSummary } from "../../types";
import { FeaturedCard } from "./FeaturedCard";

export function FeaturedMosaic({ articles }: { articles: ArticleSummary[] }) {
  const items = articles.slice(0, 3);
  if (items.length === 0) return null;

  const layoutClass =
    items.length === 1
      ? "grid grid-cols-1 gap-[10px] lg:h-[590px]"
      : items.length === 2
        ? "grid grid-cols-1 gap-[10px] lg:h-[420px] lg:grid-cols-2"
        : "grid grid-cols-1 gap-[10px] lg:h-[590px] lg:grid-cols-[2fr_1fr] lg:grid-rows-2";

  return (
    <section aria-label="Featured articles" className={layoutClass}>
      {items.map((article, index) => (
        <FeaturedCard
          key={article.id}
          article={article}
          size={index === 0 ? "large" : "small"}
          className={items.length >= 3 && index === 0 ? "lg:row-span-2" : ""}
        />
      ))}
    </section>
  );
}
