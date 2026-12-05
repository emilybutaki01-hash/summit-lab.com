import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { routes } from '@/config/routes.config';
import { ArticleForm } from '../../components/ArticleForm';
import { useCreateArticle } from '../../hooks/use-articles';
import type { ArticleCreatePayload } from '../../types';

export default function ArticleCreatePage() {
  const navigate = useNavigate();
  const create = useCreateArticle();

  return (
    <div className="space-y-6">
      <header>
        <Link to={routes.adminBlog} className="mb-2 inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <ArrowLeft className="size-4" /> Back to Blog management
        </Link>
        <h1 className="page-title">New article</h1>
        <p className="text-sm text-muted-foreground">Draft and publish a new blog article.</p>
      </header>
      <ArticleForm
        mode="create"
        onSubmit={async (payload) => {
          const saved = await create.mutateAsync(payload as ArticleCreatePayload);
          navigate(`/admin/blog/${saved.id}/edit`);
          return saved;
        }}
      />
    </div>
  );
}
