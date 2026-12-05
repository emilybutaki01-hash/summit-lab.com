import { useState } from "react"
import {
  Activity,
  Clock3,
  Eye,
  RefreshCw,
  UsersRound,
  Waypoints,
} from "lucide-react"
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/components/ui/chart"
import { Input } from "@/shared/components/forms/input"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useVisitorAnalytics } from "../../hooks/use-visitor-analytics"

const chartConfig = {
  visits: { label: "Visits", color: "var(--chart-1)" },
  uniqueVisitors: { label: "Unique visitors", color: "var(--chart-2)" },
} satisfies ChartConfig

function localDateValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function initialFromDate(): string {
  const date = new Date()
  date.setDate(date.getDate() - 29)
  return localDateValue(date)
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value)
}

function formatDuration(seconds: number): string {
  const totalSeconds = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(totalSeconds / 60)
  return `${minutes}m ${totalSeconds % 60}s`
}

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  loading,
}: {
  label: string
  value: string
  description: string
  icon: typeof UsersRound
  loading: boolean
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardDescription>{label}</CardDescription>
          {loading ? <Skeleton className="mt-2 h-8 w-24" /> : <CardTitle className="mt-1 text-2xl">{value}</CardTitle>}
        </div>
        <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}

export default function VisitorAnalyticsPage() {
  const [days, setDays] = useState(30)
  const [page, setPage] = useState(0)
  const query = useVisitorAnalytics(days, page)
  const data = query.data

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-10">
      <header className="flex flex-col justify-between gap-4 rounded-2xl border bg-gradient-to-br from-primary/[0.09] via-card to-card p-6 shadow-sm sm:flex-row sm:items-end sm:p-8">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            Public website performance
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Visitor analytics</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Traffic totals and popular pages from pseudonymous visitor sessions. Page URLs are recorded without query strings or fragments.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => void query.refetch()} disabled={query.isFetching}>
          <RefreshCw className={query.isFetching ? "animate-spin" : undefined} />
          Refresh
        </Button>
      </header>

      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr_auto] lg:items-end">
          <label className="space-y-1.5 text-sm font-medium lg:col-span-2">
            Reporting window
            <select
              value={days}
              onChange={(event) => { setDays(Number(event.target.value)); setPage(0) }}
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </label>
          <Button type="button" onClick={() => void query.refetch()} disabled={query.isFetching}>
            Apply range
          </Button>
        </CardContent>
      </Card>

      {query.isError && (
        <Alert variant="destructive">
          <AlertTitle>Visitor analytics could not be loaded</AlertTitle>
          <AlertDescription>
            {query.error instanceof Error ? query.error.message : "The analytics service returned an unexpected error."}
          </AlertDescription>
        </Alert>
      )}

      <section aria-label="Website visitor metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total events" value={data ? formatNumber(data.summary.totalEvents) : "—"} description="Recorded public events" icon={Waypoints} loading={query.isLoading} />
        <MetricCard label="Unique visitors" value={data ? formatNumber(data.summary.uniqueVisitors) : "—"} description="Distinct visitor tokens" icon={UsersRound} loading={query.isLoading} />
        <MetricCard label="Last 24 hours" value={data ? formatNumber(data.summary.eventsLast24Hours) : "—"} description="Recent activity" icon={Clock3} loading={query.isLoading} />
        <MetricCard label="Last 7 days" value={data ? formatNumber(data.summary.eventsLast7Days) : "—"} description="Recent activity" icon={Eye} loading={query.isLoading} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Most visited paths</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-3">
            {Object.entries(data?.summary.topPaths ?? {}).map(([path, count]) => (
              <div key={path} className="flex justify-between border-b pb-2 text-sm last:border-0">
                <span className="truncate pr-4 text-muted-foreground">{path}</span>
                <span className="font-semibold">{formatNumber(count)}</span>
              </div>
            ))}
            {!query.isLoading && Object.keys(data?.summary.topPaths ?? {}).length === 0 && (
              <p className="text-sm text-muted-foreground">No visitor paths recorded.</p>
            )}
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader><CardTitle>Recent events</CardTitle></CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[380px] text-sm">
              <thead className="bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="px-4 py-3 text-left">Path</th><th className="px-4 py-3 text-left">Type</th><th className="px-4 py-3 text-right">Time</th></tr>
              </thead>
              <tbody>
                {data?.events.content.map((event) => (
                  <tr key={event.id} className="border-t">
                    <td className="max-w-[240px] truncate px-4 py-3">{event.path}</td>
                    <td className="px-4 py-3">{event.eventType ?? "PAGE_VIEW"}</td>
                    <td className="px-4 py-3 text-right">{new Date(event.visitedAt).toLocaleString()}</td>
                  </tr>
                ))}
                {!query.isLoading && (data?.events.content.length ?? 0) === 0 && (
                  <tr><td colSpan={3} className="px-4 py-10 text-center text-muted-foreground">No visitor events recorded.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {data && data.events.totalPages > 1 && (
            <CardContent className="flex justify-between border-t px-4 py-3">
              <Button size="sm" variant="outline" disabled={data.events.first || query.isFetching} onClick={() => setPage((current) => Math.max(0, current - 1))}>Previous</Button>
              <Button size="sm" variant="outline" disabled={data.events.last || query.isFetching} onClick={() => setPage((current) => current + 1)}>Next</Button>
            </CardContent>
          )}
        </Card>
      </section>
    </div>
  )
}
