import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/forms/input';
import { Label } from '@/shared/components/forms/label';
import {
  useAdminCategories,
  useCreateCategory,
} from '../hooks/use-blog-taxonomy';

export function CategoryManager({ canCreate = true }: { canCreate?: boolean }) {
  const categories = useAdminCategories();
  const create = useCreateCategory();
  const [name, setName] = useState('');
  const busy = create.isPending;

  const reset = () => {
    setName('');
  };

  const submit = () => {
    const value = name.trim();
    if (!value) return;
    create.mutate({ name: value }, { onSuccess: reset });
  };

  return (
    <div className="space-y-5">
      {canCreate && (
        <form
          className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <div className="min-w-0 flex-1">
            <Label htmlFor="blog-category-name">New category</Label>
            <Input
              id="blog-category-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Research & Insights"
              maxLength={150}
              className="mt-1"
            />
          </div>
          <Button type="submit" disabled={!name.trim() || busy}>
            <Plus className="size-4" />
            {busy ? 'Saving…' : 'Add'}
          </Button>
        </form>
      )}

      {categories.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading categories…</p>
      ) : categories.isError ? (
        <p role="alert" className="text-sm text-destructive">Unable to load categories.</p>
      ) : categories.data?.length ? (
        <ul className="divide-y rounded-xl border">
          {categories.data.map((category) => (
            <li key={category.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{category.name}</p>
                <p className="truncate text-xs text-muted-foreground">/{category.slug}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No categories yet. Add one to organize your articles.
        </p>
      )}
    </div>
  );
}
