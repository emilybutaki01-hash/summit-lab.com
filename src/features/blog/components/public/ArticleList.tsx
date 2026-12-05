import type { ArticleSummary } from "../../types";
import { ArticleRow } from "./ArticleRow";

export function ArticleList({ articles }: { articles: ArticleSummary[] }) {
  return (
    <ul className="divide-y divide-[#E5E5E5]">
      {articles.map((article) => (
        <ArticleRow key={article.id} article={article} />
      ))}
    </ul>
  );
}
