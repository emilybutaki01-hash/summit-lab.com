import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDownUp,
  Eye,
  EyeOff,
  FilterX,
  Pencil,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import { Input } from '@/shared/components/forms/input';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { BlogStats } from '../../components/BlogStats';
import { ArticleStatusBadge } from '../../components/ArticleStatusBadge';
import { DeleteArticleDialog } from '../../components/DeleteArticleDialog';
import { CategoryManager } from '../../components/CategoryManager';
import { useAdminArticles, useArticleAction, useDeleteArticle } from '../../hooks/use-articles';
import { useAdminCategories } from '../../hooks/use-blog-taxonomy';
import { format } from '@/shared/utils/format';
import type { ArticleFilter, ArticleStatus } from '../../types';
import { usePermissions } from '@/features/auth/hooks/use-permissions';
import { PERMISSIONS } from '@/config/permissions.config';

const STATUSES: (ArticleStatus | 'ALL')[] = ['ALL', 'DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED'];
const PAGE_SIZE = 15;

const inputClassName = 'h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring/50';

export default function BlogDashboardPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ArticleStatus | 'ALL'>('ALL');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [featured, setFeatured] = useState<boolean | undefined>();
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteTitle, setDeleteTitle] = useState('');
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(PERMISSIONS.BLOG_CREATE);
  const canView = hasPermission(PERMISSIONS.BLOG_VIEW);
  const canUpdate = hasPermission(PERMISSIONS.BLOG_UPDATE);
  const canPublish = hasPermission(PERMISSIONS.BLOG_PUBLISH);
  const canDelete = hasPermission(PERMISSIONS.BLOG_DELETE);

  const filter: ArticleFilter = {
    page,
    size: PAGE_SIZE,
    status: status === 'ALL' ? undefined : status,
    categoryId,
    search: search.trim() || undefined,
    featured,
    sortBy: 'createdAt',
    sortDirection,
  };
  const articles = useAdminArticles(filter);
  const categories = useAdminCategories();
  const publish = useArticleAction('publish');
  const unpublish = useArticleAction('unpublish');
  const del = useDeleteArticle();

  const stats = useMemo(() => {
    const content = articles.data?.content ?? [];
    return {
      total: articles.data?.totalElements ?? 0,
      published: content.filter((article) => article.status === 'PUBLISHED').length,
      drafts: content.filter((article) => article.status === 'DRAFT').length,
      scheduled: content.filter((article) => article.status === 'SCHEDULED').length,
    };
  }, [articles.data]);

  const clearFilters = () => {
    setSearch('');
    setStatus('ALL');
    setCategoryId(undefined);
    setFeatured(undefined);
    setPage(0);
  };

  const hasFilters = Boolean(
    search || status !== 'ALL' || categoryId || featured !== undefined,
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-7 pb-10">
      <header className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.09] via-card to-card p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-20 size-64 rounded-full bg-primary/[0.08] blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              Editorial workspace
            </p>
            <h1 className="page-title">Blog</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
              Create, organize, and publish the stories your audience comes back for.
            </p>
          </div>
          {canCreate && (
            <Button size="lg" onClick={() => navigate('/admin/blog/create')}>
              <Plus />
              New article
            </Button>
          )}
        </div>
      </header>

      <BlogStats stats={stats} loading={articles.isLoading} />
      <p className="-mt-5 text-xs text-muted-foreground">
        Status counts summarize the current page; total reflects all matching articles.
      </p>

      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 text-muted-foreground" />
              <CardTitle>Find articles</CardTitle>
            </div>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <FilterX />
                Clear filters
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative sm:col-span-2 lg:col-span-1">
            <span className="sr-only">Search articles</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search title or summary"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(0); }}
              className="h-10 pl-9"
            />
          </label>

          <label>
            <span className="sr-only">Filter by status</span>
            <select
              className={inputClassName}
              value={status}
              onChange={(event) => {
                const next = STATUSES.find((value) => value === event.target.value) ?? 'ALL';
                setStatus(next);
                setPage(0);
              }}
            >
              {STATUSES.map((value) => (
                <option key={value} value={value}>{value === 'ALL' ? 'All statuses' : value}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Filter by category</span>
            <select
              className={inputClassName}
              value={categoryId ?? ''}
              onChange={(event) => {
                setCategoryId(event.target.value || undefined);
                setPage(0);
              }}
            >
              <option value="">All categories</option>
              {(categories.data ?? []).map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Featured status</span>
            <select
              className={inputClassName}
              value={featured === undefined ? '' : String(featured)}
              onChange={(event) => {
                setFeatured(event.target.value === '' ? undefined : event.target.value === 'true');
                setPage(0);
              }}
            >
              <option value="">Featured: any</option>
              <option value="true">Featured only</option>
              <option value="false">Not featured</option>
            </select>
          </label>

          <Button
            type="button"
            variant="outline"
            className="h-10 justify-start"
            onClick={() => setSortDirection((direction) => direction === 'desc' ? 'asc' : 'desc')}
          >
            <ArrowDownUp />
            Created: {sortDirection === 'desc' ? 'Newest first' : 'Oldest first'}
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="border-b bg-muted/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Articles</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {articles.data ? `${articles.data.totalElements} total` : 'Your article library'}
              </p>
            </div>
            {articles.data && (
              <span className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground">
                Page {articles.data.page + 1}{articles.data.totalPages ? ` of ${articles.data.totalPages}` : ''}
              </span>
            )}
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead className="bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Article</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Author</th>
                <th className="px-4 py-3 text-left">Last updated</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.isLoading && (
                <tr><td colSpan={6} className="px-5 py-14 text-center text-muted-foreground">Loading your articles…</td></tr>
              )}
              {articles.isError && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <p className="font-medium text-destructive">
                      {articles.error instanceof Error && 'status' in articles.error && articles.error.status === 403
                        ? 'Your account needs BLOG_VIEW permission to access articles.'
                        : 'Articles could not be loaded.'}
                    </p>
                    <Button className="mt-3" size="sm" variant="outline" onClick={() => void articles.refetch()}>
                      Try again
                    </Button>
                  </td>
                </tr>
              )}
              {!articles.isLoading && !articles.isError && (articles.data?.content.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <span className="mb-3 grid size-11 place-items-center rounded-full bg-muted">
                        <Search className="size-5 text-muted-foreground" />
                      </span>
                      <p className="font-medium">No articles found</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {hasFilters ? 'Try adjusting your filters, or clear them to see every article.' : 'Start by creating your first article.'}
                      </p>
                      {hasFilters ? (
                        <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>Clear filters</Button>
                      ) : canCreate ? (
                        <Button size="sm" className="mt-4" onClick={() => navigate('/admin/blog/create')}>
                          <Plus /> Create article
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )}
              {articles.data?.content.map((article) => (
                <tr key={article.id} className="border-t transition-colors hover:bg-muted/20">
                  <td className="px-5 py-4">
                    <span className="font-medium">{article.title}</span>
                    <p className="mt-1 text-xs text-muted-foreground">/{article.slug}</p>
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">{article.categoryName ?? 'Uncategorized'}</td>
                  <td className="px-4 py-4"><ArticleStatusBadge status={article.status} /></td>
                  <td className="px-4 py-4 text-muted-foreground">{article.authorName ?? '—'}</td>
                  <td className="px-4 py-4 text-muted-foreground">
                    {article.updatedAt ? format(new Date(article.updatedAt), 'dd MMM yyyy HH:mm') : '—'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap justify-end gap-2">
                      {canView && (
                        <Button type="button" size="sm" variant="ghost" render={<Link to={`/admin/blog/${article.id}/preview`} />}>
                          <Eye /> Preview
                        </Button>
                      )}
                      {canUpdate && (
                        <Button type="button" size="sm" variant="outline" render={<Link to={`/admin/blog/${article.id}/edit`} />}>
                          <Pencil /> Edit
                        </Button>
                      )}
                      {canPublish && article.status === 'PUBLISHED' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={unpublish.isPending}
                          onClick={() => unpublish.mutate(article.id)}
                        >
                          <EyeOff /> Unpublish
                        </Button>
                      )}
                      {canPublish && article.status !== 'PUBLISHED' && (
                        <Button type="button" size="sm" disabled={publish.isPending} onClick={() => publish.mutate(article.id)}>
                          <Send /> Publish
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => { setDeleteId(article.id); setDeleteTitle(article.title); }}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {articles.data && articles.data.totalPages > 1 && (
          <CardContent className="flex items-center justify-between border-t bg-muted/10 px-5 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {articles.data.page * articles.data.size + 1}–
              {Math.min((articles.data.page + 1) * articles.data.size, articles.data.totalElements)}
              {' '}of {articles.data.totalElements}
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={articles.data.first}
                onClick={() => setPage((current) => Math.max(0, current - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={articles.data.last}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      <section className="grid gap-5">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Categories</CardTitle>
            <p className="text-sm text-muted-foreground">Organize articles into clear sections.</p>
          </CardHeader>
          <CardContent className="p-5">
            <CategoryManager canCreate={canCreate} />
          </CardContent>
        </Card>
      </section>

      {canDelete && (
        <DeleteArticleDialog
          open={deleteId !== null}
          title={deleteTitle}
          busy={del.isPending}
          onCancel={() => setDeleteId(null)}
          onConfirm={() => {
            if (deleteId !== null) del.mutate(deleteId, { onSettled: () => setDeleteId(null) });
          }}
        />
      )}
    </div>
  );
}
