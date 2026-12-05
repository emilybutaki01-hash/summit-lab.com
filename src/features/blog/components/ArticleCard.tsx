import { Link } from 'react-router-dom';
import { format } from '@/shared/utils/format';
import type { ArticleSummary } from '../types';

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <article className="group flex h-full flex-col">
      <Link to={`/blog/${article.slug}`} className="block overflow-hidden rounded-lg bg-muted">
        {article.coverImageUrl ? (
          <img
            src={article.coverImageUrl}
            alt={article.title}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="aspect-[16/10] w-full bg-gradient-to-br from-slate-100 to-slate-200" />
        )}
      </Link>
      <div className="mt-3 flex flex-1 flex-col">
        {article.categoryName && (
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            {article.categoryName}
          </p>
        )}
        <h3 className="mt-1 text-base font-semibold leading-snug">
          <Link to={`/blog/${article.slug}`} className="hover:underline">
            {article.title}
          </Link>
        </h3>
        {article.excerpt && (
          <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{article.excerpt}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-3 text-xs text-muted-foreground">
          <span>{article.authorName ?? 'Summit Lab'}</span>
          <span>{article.publishedAt ? format(new Date(article.publishedAt), 'dd MMM yyyy') : ''}</span>
        </div>
      </div>
    </article>
  );
}
