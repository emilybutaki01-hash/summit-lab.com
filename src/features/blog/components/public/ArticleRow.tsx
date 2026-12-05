import { Link } from "react-router-dom";
import type { ArticleSummary } from "../../types";
import { ArticleByline } from "./ArticleByline";
import { CategoryLabel } from "./CategoryLabel";
import { getArticleHref } from "./article-display";
import { ArticleThumbnail } from "./ArticleThumbnail";

export function ArticleRow({ article }: { article: ArticleSummary }) {
  return (
    <li>
      <Link
        to={getArticleHref(article.slug)}
        className="group grid items-start gap-5 py-9 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447] sm:grid-cols-[minmax(0,227px)_minmax(0,1fr)] sm:gap-8"
      >
        <ArticleThumbnail
          article={article}
          className="relative aspect-[4/3] w-full rounded-[24px] bg-[#183B2B] sm:aspect-[227/170]"
        />

        <div className="flex min-h-[170px] flex-col">
          <CategoryLabel article={article} />
          <h2 className="mt-2 line-clamp-2 text-xl font-medium leading-[1.3] text-[#292D2B] sm:text-2xl">
            {article.title}
          </h2>
          {article.excerpt && (
            <span className="mt-2 line-clamp-2 text-[17px] leading-[26px] text-[#454D48]">
              {article.excerpt}
            </span>
          )}
          <ArticleByline
            article={article}
            className="mt-auto pt-4 text-[15px] group-hover:text-[#292D2B]"
          />
        </div>
      </Link>
    </li>
  );
}
