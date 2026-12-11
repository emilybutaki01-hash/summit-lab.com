import { Button } from '@/shared/components/ui/button';

interface Props {
  open: boolean;
  title: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteArticleDialog({ open, title, busy, onCancel, onConfirm }: Props) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-article-title"
      aria-describedby="delete-article-description"
      aria-busy={busy}
    >
      <div className="w-full max-w-md rounded-lg border bg-background p-5 shadow-lg">
        <h3 id="delete-article-title" className="text-base font-semibold">Delete article?</h3>
        <p id="delete-article-description" className="mt-2 text-sm text-muted-foreground">
          This will permanently delete <span className="font-medium text-foreground">“{title}”</span>.
          This action cannot be undone.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel} disabled={busy}>Cancel</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
}
