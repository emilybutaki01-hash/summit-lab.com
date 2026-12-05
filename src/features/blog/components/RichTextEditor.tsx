import { useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import type { JSONContent } from '@tiptap/react';
import { blogExtensions, EMPTY_DOC } from '../utils/tiptap-extensions';
import { EditorToolbar } from './editor/EditorToolbar';
import { LinkDialog } from './editor/LinkDialog';
import { ImageInsertDialog } from './editor/ImageInsertDialog';

interface RichTextEditorProps {
  value: string; // Tiptap JSON string
  onChange: (json: string) => void;
  placeholder?: string;
}

const safeParse = (raw: string): JSONContent => {
  try {
    return JSON.parse(raw);
  } catch {
    return JSON.parse(EMPTY_DOC);
  }
};

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const lastEmitted = useRef<string>(value);

  const editor = useEditor({
    extensions: blogExtensions,
    content: safeParse(value),
    editorProps: {
      attributes: {
        class:
          'prose prose-slate max-w-none focus:outline-none min-h-[320px] px-4 py-3 text-sm leading-7',
      },
    },
    onUpdate({ editor }) {
      const json = JSON.stringify(editor.getJSON());
      lastEmitted.current = json;
      onChange(json);
    },
  });

  // Sync external value only when it truly differs (e.g. loaded article).
  useEffect(() => {
    if (!editor) return;
    if (value === lastEmitted.current) return;
    lastEmitted.current = value;
    editor.commands.setContent(safeParse(value), { emitUpdate: false });
  }, [value, editor]);

  if (!editor) {
    return <div className="rounded-md border p-4 text-sm text-muted-foreground">Loading editor…</div>;
  }

  const openLink = () => setLinkOpen(true);

  return (
    <div className="rounded-md border bg-background">
      <EditorToolbar
        editor={editor}
        onInsertLink={openLink}
        onInsertImage={() => setImageOpen(true)}
      />
      <EditorContent editor={editor} />

      <LinkDialog
        open={linkOpen}
        initialUrl={editor.getAttributes('link').href ?? ''}
        onCancel={() => setLinkOpen(false)}
        onRemove={
          editor.isActive('link')
            ? () => { editor.chain().focus().unsetLink().run(); setLinkOpen(false); }
            : undefined
        }
        onConfirm={(url) => {
          editor.chain().focus().setLink({ href: url }).run();
          setLinkOpen(false);
        }}
      />

      <ImageInsertDialog
        open={imageOpen}
        onClose={() => setImageOpen(false)}
        onInsert={(asset, altText) => {
          editor.chain().focus().setImage({ src: asset.url, alt: altText }).run();
        }}
      />
    </div>
  );
}
