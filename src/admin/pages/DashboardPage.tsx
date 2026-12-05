import { Link } from "react-router-dom"
import { Activity, ArrowRight, Bell, BriefcaseBusiness, ClipboardCheck, ClipboardList, Plus, ShieldCheck } from "lucide-react"
import { BrandMark } from "@/shared/components/branding/brand-mark"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { useAuth } from "@/features/auth/context/auth-provider"
import { usePermissions } from "@/features/auth/hooks/use-permissions"
import { PERMISSIONS } from "@/features/auth/types"
import { routes } from "@/config/routes.config"

export function DashboardPage() {
  const { user } = useAuth()
  const { hasPermission, isSuperAdmin } = usePermissions()
  const firstName = user?.fullName?.split(" ")[0] ?? "there"
  const canViewSurveys = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_VIEW)
  const canCreateSurveys = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_CREATE)
  const canApproveSurveys = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_APPROVE)
  const canViewConsulting = isSuperAdmin || hasPermission(PERMISSIONS.CONSULTING_VIEW)
  const canViewVisitorAnalytics = hasPermission(PERMISSIONS.VISITOR_ANALYTICS_VIEW)

  return (
    <div className="flex flex-col gap-6">
      <section className="relative isolate overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[48%] bg-accent/70 lg:block" />
        <div className="grid min-h-[320px] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="flex flex-col items-start justify-center p-6 sm:p-9 lg:p-11">
            <Badge variant="outline" className="mb-5 gap-1.5 border-primary/20 bg-primary/5 text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              Summit Lab research workspace
            </Badge>
            <h1 className="page-title max-w-xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
              Turn research into meaningful progress. Access your surveys and management activities from one central workspace.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {canViewSurveys && (
                <Button size="lg" render={<Link to={routes.surveyDashboard} />}>
                  Explore Survey Management <ArrowRight data-icon="inline-end" />
                </Button>
              )}
              {canCreateSurveys && (
                <Button size="lg" variant="outline" render={<Link to={routes.createSurvey} />}>
                  <Plus /> Create a survey
                </Button>
              )}
            </div>
            {user && <p className="mt-6 text-xs text-muted-foreground">Signed in as {user.fullName}</p>}
          </div>

          <div aria-hidden="true" className="relative hidden min-h-[320px] items-center justify-center overflow-hidden lg:flex">
            <div className="absolute size-[290px] rounded-full border border-primary/10" />
            <div className="absolute size-[225px] rounded-full border border-primary/15" />
            <div className="absolute size-[155px] rounded-full border border-primary/20" />
            <div className="absolute right-[18%] top-[20%] size-3 rounded-full bg-brand shadow-[0_0_0_8px_oklch(0.87_0.2_127/0.16)]" />
            <div className="absolute bottom-[24%] left-[20%] size-2 rounded-full bg-primary/70" />
            <div className="relative flex size-36 items-center justify-center rounded-[2rem] border border-white/80 bg-white/80 shadow-[0_24px_70px_-24px_oklch(0.25_0.055_156/0.3)] backdrop-blur">
              <BrandMark className="size-20 rounded-[1.5rem]" />
            </div>
            <div className="absolute bottom-[16%] right-[12%] flex items-center gap-3 rounded-xl border bg-background/95 px-4 py-3 shadow-lg">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ClipboardCheck className="size-5" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold">Research, connected</span>
                <span className="block text-xs text-muted-foreground">From questions to insights</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {canViewConsulting && (
        <Card className="border-primary/15">
          <CardHeader>
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BriefcaseBusiness />
            </div>
            <CardTitle className="text-xl">Consultancy Management</CardTitle>
            <CardDescription className="max-w-2xl">
              Manage public consulting services, triage enquiries, create engagements and track project delivery.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button render={<Link to={routes.adminConsulting} />}>
              Open Consultancy <ArrowRight data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>
      )}

      {canViewVisitorAnalytics && (
        <Card className="border-primary/15">
          <CardHeader>
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Activity />
            </div>
            <CardTitle className="text-xl">Visitor Analytics</CardTitle>
            <CardDescription className="max-w-2xl">
              Review public website traffic, active visitors, and the pages your audience visits most.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button render={<Link to={routes.adminVisitorAnalytics} />}>
              Open analytics <ArrowRight data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>
      )}

      {canViewSurveys ? (
        <Card className="border-primary/15">
          <CardHeader>
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ClipboardList />
            </div>
            <CardTitle className="text-xl">Survey Management</CardTitle>
            <CardDescription className="max-w-2xl">
              Create, manage and distribute surveys, collect participant responses, monitor participation and transform research findings into actionable reports.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button render={<Link to={routes.surveyDashboard} />}>
              Open Survey Dashboard <ArrowRight data-icon="inline-end" />
            </Button>
            <Button variant="outline" render={<Link to={routes.surveys} />}>
              <ClipboardList /> View surveys
            </Button>
            {canCreateSurveys && (
              <Button variant="outline" render={<Link to={routes.createSurvey} />}>
                <Plus /> Create survey
              </Button>
            )}
            {canApproveSurveys && (
              <Button variant="outline" render={<Link to={routes.pendingSurveyReviews} />}>
                <ShieldCheck /> Pending approvals
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-8">
            <p className="font-medium">No application modules are available to your account</p>
            <p className="mt-1 text-sm text-muted-foreground">Your permissions are managed by the Summit Lab administrator.</p>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="mb-3 text-base font-semibold">Quick actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {canViewConsulting && (
            <Button variant="secondary" className="h-auto justify-start px-4 py-3" render={<Link to={routes.adminConsulting} />}>
              <BriefcaseBusiness />
              <span className="flex flex-col items-start">
                <span>Consultancy</span>
                <span className="text-xs font-normal text-muted-foreground">Enquiries and engagements</span>
              </span>
            </Button>
          )}
          {canViewSurveys && (
            <Button variant="secondary" className="h-auto justify-start px-4 py-3" render={<Link to={routes.surveys} />}>
              <ClipboardList />
              <span className="flex flex-col items-start">
                <span>Survey records</span>
                <span className="text-xs font-normal text-muted-foreground">Manage and review surveys</span>
              </span>
            </Button>
          )}
          {canCreateSurveys && (
            <Button variant="secondary" className="h-auto justify-start px-4 py-3" render={<Link to={routes.createSurvey} />}>
              <Plus />
              <span className="flex flex-col items-start">
                <span>New survey</span>
                <span className="text-xs font-normal text-muted-foreground">Create a survey draft</span>
              </span>
            </Button>
          )}
          {canViewSurveys && (
            <Button variant="secondary" className="h-auto justify-start px-4 py-3" render={<Link to={routes.surveyDashboard} />}>
              <Bell />
              <span className="flex flex-col items-start">
                <span>Survey dashboard</span>
                <span className="text-xs font-normal text-muted-foreground">View live survey metrics</span>
              </span>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
