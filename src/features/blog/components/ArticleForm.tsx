import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/forms/input';
import { Label } from '@/shared/components/forms/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { RichTextEditor } from './RichTextEditor';
import { FeaturedImageUpload } from './FeaturedImageUpload';
import { ArticleStatusBadge } from './ArticleStatusBadge';
import { useAutosave } from '../hooks/use-autosave';
import { useAdminCategories } from '../hooks/use-blog-taxonomy';
import { EMPTY_DOC } from '../utils/tiptap-extensions';
import type {
  ArticleAdmin, ArticleCreatePayload, ArticleImageAsset, ArticleUpdatePayload,
} from '../types';

interface Props {
  mode: 'create' | 'edit';
  initial?: ArticleAdmin;
  onSubmit: (payload: ArticleCreatePayload | ArticleUpdatePayload) => Promise<ArticleAdmin>;
  onDelete?: () => void;
  onPublish?: () => void;
  onUnpublish?: () => void;
  onArchive?: () => void;
  onSchedule?: (iso: string) => void;
}

interface FormState {
  title: string;
  excerpt: string;
  contentJson: string;
  categoryId?: string;
  tags: string;
  featured: boolean;
  featuredImageId?: string;
  featuredImageUrl?: string;
  scheduledAt: string; // ISO local
}

export function ArticleForm({
  mode, initial, onSubmit, onDelete, onPublish, onUnpublish, onArchive, onSchedule,
}: Props) {
  const categories = useAdminCategories();
  const [state, setState] = useState<FormState>(() => ({
    title: initial?.title ?? '',
    excerpt: initial?.excerpt ?? '',
    contentJson: initial?.contentJson ?? EMPTY_DOC,
    categoryId: initial?.categoryId,
    tags: initial?.tags ?? '',
    featured: initial?.featured ?? false,
    featuredImageId: initial?.featuredImageId,
    featuredImageUrl: initial?.featuredImageUrl,
    scheduledAt: initial?.scheduledPublishAt ?? '',
  }));
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(initial?.status ?? 'DRAFT');

  useEffect(() => {
    if (!initial) return;
    setState({
      title: initial.title,
      excerpt: initial.excerpt ?? '',
      contentJson: initial.contentJson,
      categoryId: initial.categoryId,
      tags: initial.tags ?? '',
      featured: initial.featured,
      featuredImageId: initial.featuredImageId,
      featuredImageUrl: initial.featuredImageUrl,
      scheduledAt: initial.scheduledPublishAt ?? '',
    });
    setStatus(initial.status);
  }, [initial]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setState((s) => ({ ...s, [key]: value }));

  const buildPayload = (): ArticleCreatePayload => ({
    title: state.title,
    excerpt: state.excerpt || undefined,
    contentJson: state.contentJson,
    categoryId: state.categoryId,
    tags: state.tags.trim() || undefined,
    featured: state.featured,
    featuredImageId: state.featuredImageId,
    scheduledPublishAt: state.scheduledAt || undefined,
  });

  // Autosave (only for edit mode — new articles must not be silently created)
  const autosave = useAutosave({
    value: state,
    enabled: mode === 'edit' && !!initial,
    onSave: async () => {
      if (!state.title.trim()) return;
      await onSubmit(buildPayload());
    },
  });

  const submit = async () => {
    if (!state.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      const saved = await onSubmit(buildPayload());
      setStatus(saved.status);
      toast.success(mode === 'create' ? 'Article saved' : 'Changes saved');
    } catch (e: any) {
      toast.error(e?.message ?? 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* Main editor */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="article-title">Title</Label>
          <Input
            id="article-title"
            value={state.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="A clear, specific title"
            maxLength={220}
            className="mt-1 text-lg"
          />
        </div>

        <div>
          <Label htmlFor="article-category">Category</Label>
          <select
            id="article-category"
            className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm"
            value={state.categoryId ?? ''}
            onChange={(e) => set('categoryId', e.target.value || undefined)}
          >
            <option value="">No category</option>
            {(categories.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="article-excerpt">Excerpt</Label>
          <Textarea
            id="article-excerpt"
            value={state.excerpt}
            onChange={(e) => set('excerpt', e.target.value)}
            placeholder="A short summary used on the article listing page"
            maxLength={600}
            className="mt-1"
            rows={2}
          />
        </div>

        <div>
          <Label>Content</Label>
          <div className="mt-1">
            <RichTextEditor
              value={state.contentJson}
              onChange={(json) => set('contentJson', json)}
            />
          </div>
        </div>
      </div>

      {/* Settings sidebar */}
      <aside className="space-y-6">
        <section className="rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Status</p>
            <ArticleStatusBadge status={status} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={submit} disabled={saving || autosave.state === 'saving'}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
            {onPublish && (
              <Button size="sm" variant="outline" onClick={onPublish}>Publish</Button>
            )}
            {onUnpublish && (
              <Button size="sm" variant="outline" onClick={onUnpublish}>Unpublish</Button>
            )}
            {onArchive && (
              <Button size="sm" variant="ghost" onClick={onArchive}>Archive</Button>
            )}
            {onDelete && (
              <Button size="sm" variant="ghost" className="text-destructive" onClick={onDelete}>
                Delete
              </Button>
            )}
          </div>
          {mode === 'edit' && (
            <p className="mt-2 text-xs text-muted-foreground">
              {autosave.state === 'saving' && 'Autosaving…'}
              {autosave.state === 'saved' && 'All changes saved'}
              {autosave.state === 'error' && 'Autosave failed — save manually'}
            </p>
          )}
        </section>

        <section className="rounded-lg border p-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={state.featured}
              onChange={(event) => set('featured', event.target.checked)}
            />
            Featured article
          </label>
        </section>

        {onSchedule && (
          <section className="rounded-lg border p-4">
            <p className="text-sm font-medium">Schedule</p>
            <Input
              type="datetime-local"
              value={state.scheduledAt ? state.scheduledAt.slice(0, 16) : ''}
              onChange={(e) => set('scheduledAt', e.target.value ? new Date(e.target.value).toISOString() : '')}
              className="mt-2"
            />
            <Button
              size="sm"
              variant="outline"
              className="mt-2 w-full"
              disabled={!state.scheduledAt}
              onClick={() => onSchedule(state.scheduledAt)}
            >
              Schedule publication
            </Button>
          </section>
        )}

        <section className="rounded-lg border p-4">
          <p className="text-sm font-medium">Featured image</p>
          <div className="mt-2">
            <FeaturedImageUpload
              value={state.featuredImageId && state.featuredImageUrl ? { id: state.featuredImageId, url: state.featuredImageUrl } : null}
              onChange={(asset: ArticleImageAsset | null) => {
                set('featuredImageId', asset?.id);
                set('featuredImageUrl', asset?.url);
              }}
            />
          </div>
        </section>

        <section className="rounded-lg border p-4">
          <p className="text-sm font-medium">Tags</p>
          <Input
            value={state.tags}
            onChange={(event) => set('tags', event.target.value)}
            placeholder="research, policy, leadership"
            maxLength={400}
            className="mt-2"
          />
          <p className="mt-1 text-xs text-muted-foreground">Separate tags with commas.</p>
        </section>
      </aside>
    </div>
  );
}
