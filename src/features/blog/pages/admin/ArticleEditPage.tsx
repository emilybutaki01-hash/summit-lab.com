import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { routes } from '@/config/routes.config';
import { ArticleForm } from '../../components/ArticleForm';
import { DeleteArticleDialog } from '../../components/DeleteArticleDialog';
import {
  useAdminArticle,
  useArticleAction,
  useDeleteArticle,
  useScheduleArticle,
  useUpdateArticle,
} from '../../hooks/use-articles';
import type { ArticleUpdatePayload } from '../../types';

export default function ArticleEditPage() {
  const { id } = useParams<{ id: string }>();
  const articleId = id ?? '';
  const navigate = useNavigate();
  const article = useAdminArticle(articleId);
  const update = useUpdateArticle(articleId);
  const publish = useArticleAction('publish');
  const unpublish = useArticleAction('unpublish');
  const archive = useArticleAction('archive');
  const schedule = useScheduleArticle();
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
        <a
          href={`/blog/${initial.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline"
        >
          View public page →
        </a>
      </header>

      <ArticleForm
        mode="edit"
        initial={initial}
        onSubmit={async (payload) => update.mutateAsync(payload as ArticleUpdatePayload)}
        onPublish={() => publish.mutate(articleId)}
        onUnpublish={() => unpublish.mutate(articleId)}
        onArchive={() => archive.mutate(articleId)}
        onSchedule={(iso) => schedule.mutate({ id: articleId, when: iso })}
        onDelete={() => setShowDelete(true)}
      />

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

    </div>
  );
}
