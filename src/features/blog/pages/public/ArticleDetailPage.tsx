import { Link, useParams } from "react-router-dom";
import { routes } from "@/config/routes.config";
import { ArticleByline } from "../../components/public/ArticleByline";
import { ArticleList } from "../../components/public/ArticleList";
import { ArticleThumbnail } from "../../components/public/ArticleThumbnail";
import { CategoryLabel } from "../../components/public/CategoryLabel";
import { ArticleRenderer } from "../../components/ArticleRenderer";
import { usePublicArticle, usePublicRelated } from "../../hooks/use-articles";

export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = usePublicArticle(slug);
  const related = usePublicRelated(slug, 3);

  if (article.isLoading) {
    return (
      <div
        role="status"
        className="mx-auto max-w-[780px] px-5 py-20 text-center text-[#52665A]"
      >
        Loading article…
      </div>
    );
  }

  if (article.isError || !article.data) {
    return (
      <div className="mx-auto max-w-[780px] px-5 py-20 text-center">
        <h1 className="text-2xl font-semibold text-[#292D2B]">Article not found</h1>
        <p className="mt-2 text-[#52665A]">
          The article you’re looking for may have been removed.
        </p>
        <Link
          to={routes.blog}
          className="mt-5 inline-block text-sm font-medium text-[#126C39] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
        >
          ← Back to all articles
        </Link>
      </div>
    );
  }

  const currentArticle = article.data;
  const relatedItems = (related.data ?? [])
    .filter((item) => item.slug !== currentArticle.slug)
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-[900px] bg-white px-5 pb-20 pt-14 text-[#292D2B] sm:px-8 sm:pt-20">
      <Link
        to={routes.blog}
        className="text-sm font-medium text-[#126C39] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
      >
        ← Insights &amp; Perspectives
      </Link>

      <header className="mt-8">
        <CategoryLabel article={currentArticle} />
        <h1 className="page-title mt-3 font-sans font-light uppercase">
          {currentArticle.title}
        </h1>
        <ArticleByline article={currentArticle} className="mt-5 text-base" />
      </header>

      {currentArticle.coverImageUrl && (
        <ArticleThumbnail
          article={currentArticle}
          className="relative mt-8 aspect-[16/9] w-full rounded-[24px] bg-[#183B2B]"
          loading="eager"
        />
      )}

      <div className="mt-8 max-w-none">
        <ArticleRenderer contentJson={currentArticle.contentJson} />
      </div>

      {currentArticle.tags.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2" aria-label="Article topics">
          {currentArticle.tags.map((tag) => (
            <li
              key={tag}
              className="text-xs font-medium uppercase tracking-[0.12em] text-[#52665A]"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}

      {relatedItems.length > 0 && (
        <section aria-labelledby="related-reading" className="mt-16">
          <h2 id="related-reading" className="section-title text-[#292D2B]">
            Related reading
          </h2>
          <div className="mt-2">
            <ArticleList articles={relatedItems} />
          </div>
        </section>
      )}
    </article>
  );
}
