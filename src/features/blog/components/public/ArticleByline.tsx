import type { ArticleSummary } from "../../types";
import { formatPublishedDate, getArticleAuthors } from "./article-display";

export function ArticleByline({
  article,
  className = "",
}: {
  article: ArticleSummary;
  className?: string;
}) {
  const authors = getArticleAuthors(article);
  const date = formatPublishedDate(article.publishedAt);
  const readingTime = article.readingTimeMinutes;

  return (
    <p className={`flex flex-wrap items-center gap-x-1.5 text-[15px] leading-6 text-[#292D2B] ${className}`}>
      <span>By</span>
      {authors.map((author, index) => (
        <span key={`${author}-${index}`}>
          {index > 0 && (index === authors.length - 1 ? " and " : ", ")}
          <span className="text-[#126C39]">{author}</span>
        </span>
      ))}
      {date && (
        <>
          <span aria-hidden="true" className="mx-3 h-5 w-px bg-[#69736C]" />
          <time dateTime={article.publishedAt}>{date}</time>
        </>
      )}
      {readingTime !== undefined && (
        <>
          <span aria-hidden="true" className="mx-3 h-5 w-px bg-[#69736C]" />
          <span>{readingTime} min read</span>
        </>
      )}
    </p>
  );
}
