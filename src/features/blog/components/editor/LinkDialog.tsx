import { useEffect, useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/forms/input';
import { Label } from '@/shared/components/forms/label';

interface Props {
  open: boolean;
  initialUrl: string;
  onCancel: () => void;
  onConfirm: (url: string) => void;
  onRemove?: () => void;
}

export function LinkDialog({ open, initialUrl, onCancel, onConfirm, onRemove }: Props) {
  const [url, setUrl] = useState(initialUrl);

  useEffect(() => {
    if (open) setUrl(initialUrl);
  }, [open, initialUrl]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-lg border bg-background p-4 shadow-lg">
        <h3 className="text-sm font-semibold">Insert link</h3>
        <div className="mt-3 space-y-2">
          <Label htmlFor="link-url">URL</Label>
          <Input
            id="link-url"
            autoFocus
            value={url}
            placeholder="https://example.com"
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          {onRemove && (
            <Button type="button" variant="ghost" onClick={onRemove}>
              Remove
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={() => onConfirm(url.trim())} disabled={!url.trim()}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
