import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ClipboardList, Plus, RefreshCw } from "lucide-react"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/tables/table"
import { isApiError } from "@/services/api/errors"
import { usePermissions } from "@/features/auth/hooks/use-permissions"
import { PERMISSIONS } from "@/features/auth/types"
import { routes } from "@/config/routes.config"
import { surveyService } from "../api/survey-service"
import type { PageResponse, SurveySummary } from "../types"

function humanize(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function SurveyDashboard() {
  const { hasPermission, isSuperAdmin } = usePermissions()
  const [page, setPage] = useState<PageResponse<SurveySummary>>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const canCreate = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_CREATE)

  async function load() {
    setLoading(true)
    setError("")
    try {
      const response = await surveyService.list({ page: 0, size: 20, sort: "createdAt,desc" })
      setPage(response.data)
    } catch (cause) {
      setError(isApiError(cause) ? cause.message : "Could not load surveys.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-primary">Survey Management</p>
          <h1 className="page-title mt-1">Surveys</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void load()} disabled={loading}><RefreshCw /> Refresh</Button>
          {canCreate && <Button render={<Link to={routes.createSurvey} />}><Plus /> Create survey</Button>}
        </div>
      </div>

      {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>}
      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading surveys…</div>
      ) : page ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2"><ClipboardList /> Survey records</span>
              <span className="text-sm font-normal text-muted-foreground">{page.totalElements} total</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {page.content.length ? (
              <>
                <Table>
                  <TableHeader><TableRow><TableHead>Survey</TableHead><TableHead>Status</TableHead><TableHead>Owner</TableHead><TableHead>Submissions</TableHead><TableHead /></TableRow></TableHeader>
                  <TableBody>
                    {page.content.map((survey) => (
                      <TableRow key={survey.id}>
                        <TableCell><div className="font-medium">{survey.title}</div><div className="text-xs text-muted-foreground">{survey.slug ?? survey.id}</div></TableCell>
                        <TableCell><Badge variant="outline">{humanize(survey.status)}</Badge></TableCell>
                        <TableCell>{survey.ownerName ?? "—"}</TableCell>
                        <TableCell>{survey.submissionCount}</TableCell>
                        <TableCell className="text-right"><Button size="sm" variant="outline" render={<Link to={routes.surveyDetailsFor(survey.id)} />}>View</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                  <span>Page {page.page + 1} of {Math.max(page.totalPages, 1)}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page.first || loading} onClick={() => void surveyService.list({ page: page.page - 1, size: page.size, sort: "createdAt,desc" }).then((response) => setPage(response.data)).catch((cause: unknown) => setError(isApiError(cause) ? cause.message : "Could not load surveys."))}>Previous</Button>
                    <Button variant="outline" size="sm" disabled={page.last || loading} onClick={() => void surveyService.list({ page: page.page + 1, size: page.size, sort: "createdAt,desc" }).then((response) => setPage(response.data)).catch((cause: unknown) => setError(isApiError(cause) ? cause.message : "Could not load surveys."))}>Next</Button>
                  </div>
                </div>
              </>
            ) : <p className="py-8 text-center text-sm text-muted-foreground">No surveys have been created yet.</p>}
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
