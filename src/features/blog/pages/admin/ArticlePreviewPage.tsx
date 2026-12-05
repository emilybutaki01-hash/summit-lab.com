import { Link, useParams } from 'react-router-dom';
import { routes } from '@/config/routes.config';
import { format } from '@/shared/utils/format';
import { ArticleRenderer } from '../../components/ArticleRenderer';
import { useAdminArticle } from '../../hooks/use-articles';

/**
 * Preview uses the same ArticleRenderer as the public article page, guaranteeing
 * the preview matches the published view. Content comes from the authenticated
 * admin endpoint — unpublished articles are never fetched through public routes.
 */
export default function ArticlePreviewPage() {
  const { id } = useParams<{ id: string }>();
  const article = useAdminArticle(id);

  if (article.isLoading) return <p className="py-10 text-center text-muted-foreground">Loading preview…</p>;
  if (article.isError || !article.data) return <p className="py-10 text-center text-destructive">Article not found.</p>;

  const a = article.data;
  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-4">
          <Link to={routes.adminBlog} className="text-sm text-primary hover:underline">← Back to Blog management</Link>
          <Link to={`/admin/blog/${a.id}/edit`} className="text-sm text-primary hover:underline">Back to editor</Link>
        </div>
        <span className="text-xs text-muted-foreground">
          Preview only · Status: {a.status}
        </span>
      </div>

      <article>
        <header>
          {a.categoryName && (
            <p className="text-xs font-medium uppercase tracking-wide text-primary">{a.categoryName}</p>
          )}
          <h1 className="page-title mt-2">{a.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {a.authorName ?? 'Summit Lab'}
            {a.publishedAt && <> · {format(new Date(a.publishedAt), 'dd MMM yyyy')}</>}
          </p>
        </header>

        {a.featuredImageUrl && (
          <img src={a.featuredImageUrl} alt={a.title} className="mt-6 aspect-[16/9] w-full rounded-xl object-cover" />
        )}

        <div className="mt-8">
          <ArticleRenderer contentJson={a.contentJson} />
        </div>
      </article>
    </div>
  );
}
