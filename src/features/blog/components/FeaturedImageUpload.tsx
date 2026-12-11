import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/button';
import { ImagePlus, Pencil, Trash2 } from 'lucide-react';
import { blogService } from '../api/blog-service';
import { ImageEditorDialog } from './ImageEditorDialog';
import type { ArticleImageAsset } from '../types';

interface Props {
  value?: { id: string; url: string } | null;
  onChange: (asset: ArticleImageAsset | null) => void;
  postId?: string;
}

export function FeaturedImageUpload({ value, onChange, postId }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const upload = async (blob: Blob) => {
    try {
      setUploading(true);
      if (postId) {
        const updated = await blogService.adminUploadCover(postId, blob);
        onChange(updated.featuredImageId && updated.featuredImageUrl
          ? { id: updated.featuredImageId, url: updated.featuredImageUrl }
          : null);
      } else {
        const asset = await blogService.adminUploadImage(blob);
        onChange(asset);
      }
      toast.success('Featured image saved');
    } catch (err: any) {
      toast.error(err?.message ?? 'Upload failed');
    } finally {
      setUploading(false);
      setPendingFile(null);
    }
  };

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative overflow-hidden rounded-md border">
          <img src={value.url} alt="Featured" className="aspect-video w-full object-cover" />
          <div className="absolute right-2 top-2 flex gap-1">
            <Button
              size="icon"
              type="button"
              variant="secondary"
              onClick={() => inputRef.current?.click()}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              type="button"
              variant="destructive"
              onClick={() => onChange(null)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex aspect-video w-full items-center justify-center rounded-md border-2 border-dashed text-sm text-muted-foreground hover:bg-muted/40"
        >
          <ImagePlus className="mr-2 h-4 w-4" />
          {uploading ? 'Uploading…' : 'Add featured image'}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setPendingFile(f);
          setEditing(true);
          e.currentTarget.value = '';
        }}
      />

      {pendingFile && editing && (
        <ImageEditorDialog
          file={pendingFile}
          open={editing}
          aspect={16 / 9}
          presetAspects={[16 / 9, 4 / 3, 1]}
          onCancel={() => { setEditing(false); setPendingFile(null); }}
          onApply={(blob) => {
            setEditing(false);
            void upload(blob);
          }}
        />
      )}
    </div>
  );
}
