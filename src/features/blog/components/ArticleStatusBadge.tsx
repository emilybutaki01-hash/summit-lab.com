import { Badge } from '@/shared/components/ui/badge';
import type { ArticleStatus } from '../types';

const CONFIG: Record<ArticleStatus, { label: string; className: string }> = {
  DRAFT:     { label: 'Draft',     className: 'bg-slate-100 text-slate-700 border-slate-200' },
  SCHEDULED: { label: 'Scheduled', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  PUBLISHED: { label: 'Published', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  ARCHIVED:  { label: 'Archived',  className: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
};

export function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
  const cfg = CONFIG[status] ?? CONFIG.DRAFT;
  return <Badge variant="outline" className={cfg.className}>{cfg.label}</Badge>;
}
