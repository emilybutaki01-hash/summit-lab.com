import { useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { blogExtensions } from '../utils/tiptap-extensions';

interface ArticleRendererProps {
  /** Tiptap JSON string as returned by the backend. */
  contentJson: string;
  className?: string;
}

const parse = (raw: string) => {
  try {
    return JSON.parse(raw);
  } catch {
    return { type: 'doc', content: [{ type: 'paragraph' }] };
  }
};

export function ArticleRenderer({ contentJson, className = '' }: ArticleRendererProps) {
  const content = useMemo(() => parse(contentJson), [contentJson]);

  const editor = useEditor({
    extensions: blogExtensions,
    content,
    editable: false,
  });

  if (!editor) {
    return (
      <div className={`prose prose-slate max-w-none ${className}`}>
        <p className="text-muted-foreground">Loading article…</p>
      </div>
    );
  }

  return (
    <div className={`blog-article-body ${className}`}>
      <EditorContent editor={editor} />
    </div>
  );
}
