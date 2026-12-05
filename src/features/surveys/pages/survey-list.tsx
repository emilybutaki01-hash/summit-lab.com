import { useEffect, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Plus, RefreshCw, Search } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Input } from "@/shared/components/forms/input"
import { Badge } from "@/shared/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/tables/table"
import { surveyService } from "../api/survey-service"
import type { PageResponse, SurveyStatus, SurveySummary } from "../types"
import { isApiError } from "@/services/api/errors"
import { usePermissions } from "@/features/auth/hooks/use-permissions"
import { PERMISSIONS } from "@/features/auth/types"
import { routes } from "@/config/routes.config"

const statuses: SurveyStatus[] = [
  "DRAFT",
  "SCHEDULED",
  "PUBLISHED",
  "CLOSED",
  "ARCHIVED",
]

function humanize(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function SurveyList() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { hasPermission, isSuperAdmin } = usePermissions()
  const canCreate = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_CREATE)
  const [page, setPage] = useState<PageResponse<SurveySummary>>()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState(searchParams.get("status") ?? "")
  const [currentPage, setCurrentPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  async function load() {
    setLoading(true)
    setError("")
    try {
      const response = await surveyService.list({
        page: currentPage,
        size: 20,
        sort: "createdAt,desc",
        search: search || undefined,
        status: status || undefined,
      })
      setPage(response.data)
    } catch (cause) {
      const message = isApiError(cause) ? cause.message : "Could not load surveys."
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [currentPage])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Surveys</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create, monitor and manage survey programmes.</p>
        </div>
        {canCreate && (
          <Button onClick={() => navigate(routes.createSurvey)}>
            <Plus /> New survey
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Survey records</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-2 md:grid-cols-[minmax(220px,1fr)_220px_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && (setCurrentPage(0), void load())}
                placeholder="Search surveys"
                className="pl-8"
              />
            </div>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
            >
              <option value="">All statuses</option>
              {statuses.map((item) => <option key={item} value={item}>{humanize(item)}</option>)}
            </select>
            <Button variant="outline" onClick={() => (setCurrentPage(0), void load())}>
              <RefreshCw /> Apply
            </Button>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-muted-foreground">Loading surveys…</div>
          ) : page && page.content.length ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Survey</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Responses</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {page.content.map((survey) => (
                    <TableRow key={survey.id}>
                      <TableCell>
                        <div className="font-medium">{survey.title}</div>
                        <div className="text-xs text-muted-foreground">{survey.slug ?? survey.id}</div>
                      </TableCell>
                      <TableCell>{survey.ownerName ?? "—"}</TableCell>
                      <TableCell><Badge variant="outline">{humanize(survey.status)}</Badge></TableCell>
                      <TableCell>{survey.departmentName ?? "—"}</TableCell>
                      <TableCell>{survey.submissionCount}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" render={<Link to={routes.surveyDetailsFor(survey.id)} />}>View</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{page.totalElements} total</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page.first} onClick={() => setCurrentPage((value) => value - 1)}>Previous</Button>
                  <Button variant="outline" size="sm" disabled={page.last} onClick={() => setCurrentPage((value) => value + 1)}>Next</Button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 text-center">
              <p className="font-medium">No surveys found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {canCreate ? "Create a survey or adjust your filters." : "Adjust your filters or contact an administrator."}
              </p>
              {canCreate && (
                <Button className="mt-4" render={<Link to={routes.createSurvey} />}>
                  <Plus /> Create survey
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
