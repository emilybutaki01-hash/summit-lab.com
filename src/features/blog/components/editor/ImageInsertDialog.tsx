import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/forms/input';
import { Label } from '@/shared/components/forms/label';
import { blogService } from '../../api/blog-service';
import type { ArticleImageAsset } from '../../types';
import { ImageEditorDialog } from '../ImageEditorDialog';

interface Props {
  open: boolean;
  onClose: () => void;
  onInsert: (image: ArticleImageAsset, altText: string) => void;
}

export function ImageInsertDialog({ open, onClose, onInsert }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState('');
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (!open) return null;

  const reset = () => {
    setFile(null);
    setAltText('');
    setEditing(false);
    setUploading(false);
  };

  const handleApply = async (blob: Blob) => {
    try {
      setUploading(true);
      const asset = await blogService.adminUploadImage(blob);
      onInsert(asset, altText);
      toast.success('Image inserted');
      reset();
      onClose();
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-lg border bg-background p-4 shadow-lg">
        <h3 className="text-sm font-semibold">Insert image</h3>

        <div className="mt-3 space-y-3">
          <div className="space-y-1">
            <Label htmlFor="insert-file">Image</Label>
            <Input
              id="insert-file"
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="insert-alt">Alternative text *</Label>
            <Input
              id="insert-alt"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe the image for screen readers"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-between gap-2">
          <Button type="button" variant="outline" onClick={() => { reset(); onClose(); }}>
            Cancel
          </Button>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!file || !altText.trim()}
              onClick={() => setEditing(true)}
            >
              Edit image
            </Button>
            <Button
              type="button"
              disabled={!file || !altText.trim() || uploading}
              onClick={() => file && handleApply(file)}
            >
              {uploading ? 'Uploading…' : 'Upload & insert'}
            </Button>
          </div>
        </div>

        {file && editing && (
          <ImageEditorDialog
            file={file}
            open={editing}
            aspect={undefined}
            onCancel={() => setEditing(false)}
            onApply={(blob) => { setEditing(false); handleApply(blob); }}
          />
        )}
      </div>
    </div>
  );
}
