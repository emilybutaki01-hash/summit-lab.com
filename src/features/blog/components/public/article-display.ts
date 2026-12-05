import { routes } from "@/config/routes.config";
import type { ArticleSummary } from "../../types";

export function getArticleCategories(article: ArticleSummary) {
  const categories = article.categoryNames?.map((name) => name.trim()).filter(Boolean);
  if (categories?.length) return categories;
  return article.categoryName?.trim() ? [article.categoryName.trim()] : [];
}

export function getArticleAuthors(article: ArticleSummary) {
  const authors = article.authorNames?.map((name) => name.trim()).filter(Boolean);
  if (authors?.length) return authors;
  return [article.authorName?.trim() || "Summit Lab"];
}

export function getArticleHref(slug: string) {
  return `${routes.blog}/${encodeURIComponent(slug)}`;
}

export function formatPublishedDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}
