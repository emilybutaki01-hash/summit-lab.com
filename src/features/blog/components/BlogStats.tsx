import { Card, CardContent } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import type { PageResult, ArticleAdmin } from '../types';

interface Props {
  stats: {
    total: number;
    published: number;
    drafts: number;
    scheduled: number;
  };
  loading?: boolean;
}

function CompactStat({ label, value, loading }: { label: string; value: number; loading?: boolean }) {
  return (
    <Card className="rounded-lg">
      <CardContent className="p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        {loading ? (
          <Skeleton className="mt-2 h-7 w-16" />
        ) : (
          <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function BlogStats({ stats, loading }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <CompactStat label="Total" value={stats.total} loading={loading} />
      <CompactStat label="Published" value={stats.published} loading={loading} />
      <CompactStat label="Drafts" value={stats.drafts} loading={loading} />
      <CompactStat label="Scheduled" value={stats.scheduled} loading={loading} />
    </div>
  );
}
