import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { ArticleStatusBadge } from '../../components/ArticleStatusBadge';
import { routes } from '@/config/routes.config';
import { PERMISSIONS } from '@/config/permissions.config';
import { usePermissions } from '@/features/auth/hooks/use-permissions';
import { ArticleForm } from '../../components/ArticleForm';
import { DeleteArticleDialog } from '../../components/DeleteArticleDialog';
import {
  useAdminArticle,
  useArticleAction,
  useDeleteArticle,
  useUpdateArticle,
} from '../../hooks/use-articles';
import type { ArticleUpdatePayload } from '../../types';

export default function ArticleEditPage() {
  const { id } = useParams<{ id: string }>();
  const articleId = id ?? '';
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const canUpdate = hasPermission(PERMISSIONS.BLOG_UPDATE);
  const canView = hasPermission(PERMISSIONS.BLOG_VIEW);
  const canPublish = hasPermission(PERMISSIONS.BLOG_PUBLISH);
  const canDelete = hasPermission(PERMISSIONS.BLOG_DELETE);
  const article = useAdminArticle(articleId);
  const update = useUpdateArticle(articleId);
  const publish = useArticleAction('publish');
  const unpublish = useArticleAction('unpublish');
  const archive = useArticleAction('archive');
  const del = useDeleteArticle();
  const [showDelete, setShowDelete] = useState(false);

  if (article.isLoading) return <p className="py-10 text-center text-muted-foreground">Loading article…</p>;
  if (article.isError || !article.data) return <p className="py-10 text-center text-destructive">Article not found.</p>;

  const initial = article.data;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link to={routes.adminBlog} className="mb-2 inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="size-4" /> Back to Blog management
          </Link>
          <h1 className="page-title">Edit article</h1>
          <p className="text-sm text-muted-foreground">Changes autosave after a few seconds of inactivity.</p>
        </div>
        {canView && initial.status === 'PUBLISHED' && (
          <a
            href={`/blog/${initial.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline"
          >
            View public page →
          </a>
        )}
      </header>

      {canUpdate ? (
        <ArticleForm
          mode="edit"
          initial={initial}
          onSubmit={async (payload) => update.mutateAsync(payload as ArticleUpdatePayload)}
          onPublish={canPublish ? () => publish.mutate(articleId) : undefined}
          onUnpublish={canPublish ? () => unpublish.mutate(articleId) : undefined}
          onArchive={canPublish ? () => archive.mutate(articleId) : undefined}
          onDelete={canDelete ? () => setShowDelete(true) : undefined}
        />
      ) : (
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">Article actions</p>
            <p className="mt-1 text-sm text-muted-foreground">You can manage this article’s status, but cannot edit its content.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ArticleStatusBadge status={initial.status} />
            {canPublish && initial.status !== 'PUBLISHED' && (
              <Button size="sm" disabled={publish.isPending} onClick={() => publish.mutate(articleId)}>Publish</Button>
            )}
            {canPublish && initial.status === 'PUBLISHED' && (
              <Button size="sm" variant="outline" disabled={unpublish.isPending} onClick={() => unpublish.mutate(articleId)}>Unpublish</Button>
            )}
            {canDelete && (
              <Button size="sm" variant="destructive" onClick={() => setShowDelete(true)}>Delete</Button>
            )}
          </div>
        </section>
      )}

      {canDelete && (
        <DeleteArticleDialog
          open={showDelete}
          title={initial.title}
          busy={del.isPending}
          onCancel={() => setShowDelete(false)}
          onConfirm={() =>
            del.mutate(articleId, {
              onSuccess: () => { setShowDelete(false); navigate('/admin/blog'); },
            })
          }
        />
      )}

    </div>
  );
}
