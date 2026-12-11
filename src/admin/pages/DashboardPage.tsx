import { Link } from "react-router-dom"
import {
  Activity,
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Images,
  Newspaper,
  Plus,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { BrandMark } from "@/shared/components/branding/brand-mark"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { useAuth } from "@/features/auth/context/auth-provider"
import { usePermissions } from "@/features/auth/hooks/use-permissions"
import { PERMISSIONS } from "@/config/permissions.config"
import { routes } from "@/config/routes.config"

interface DashboardAction {
  label: string
  href: string
  icon?: LucideIcon
}

interface DashboardModule {
  title: string
  description: string
  href: string
  icon: LucideIcon
  actions?: DashboardAction[]
}

export function DashboardPage() {
  const { user } = useAuth()
  const { hasPermission, isSuperAdmin } = usePermissions()
  const firstName = user?.fullName?.split(" ")[0] ?? "there"
  const canViewSurveys = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_VIEW)
  const canCreateSurveys = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_CREATE)
  const canApproveSurveys = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_APPROVE)

  const modules: DashboardModule[] = [
    ...(canViewSurveys
      ? [{
          title: "Survey management",
          description: "Manage research surveys, monitor participation, and review approvals.",
          href: routes.surveyDashboard,
          icon: ClipboardList,
          actions: [
            { label: "View surveys", href: routes.surveys },
            ...(canCreateSurveys ? [{ label: "Create survey", href: routes.createSurvey, icon: Plus }] : []),
            ...(canApproveSurveys ? [{ label: "Pending approvals", href: routes.pendingSurveyReviews, icon: Bell }] : []),
          ],
        }]
      : []),
    ...(hasPermission(PERMISSIONS.TRAINING_VIEW)
      ? [{
          title: "Training programmes",
          description: "Manage training programmes, publication, and learner-facing previews.",
          href: routes.adminTrainings,
          icon: GraduationCap,
        }]
      : []),
    ...(hasPermission(PERMISSIONS.EVENT_VIEW)
      ? [{
          title: "Events",
          description: "Create, publish, and manage Summit Lab calendar events.",
          href: routes.adminEvents,
          icon: CalendarDays,
        }]
      : []),
    ...(hasPermission(PERMISSIONS.CONSULTING_VIEW)
      ? [{
          title: "Consultancy",
          description: "Manage public services, enquiries, engagements, and project delivery.",
          href: routes.adminConsulting,
          icon: BriefcaseBusiness,
        }]
      : []),
    ...(hasPermission(PERMISSIONS.BLOG_VIEW)
      ? [{
          title: "Blog",
          description: "Create and publish stories for the Summit Lab website.",
          href: routes.adminBlog,
          icon: Newspaper,
          actions: hasPermission(PERMISSIONS.BLOG_CREATE)
            ? [{ label: "New article", href: routes.createBlogArticle, icon: Plus }]
            : [],
        }]
      : []),
    ...(hasPermission(PERMISSIONS.GALLERY_VIEW)
      ? [{
          title: "Gallery",
          description: "Organize and publish albums, images, and video content.",
          href: routes.adminGallery,
          icon: Images,
        }]
      : []),
    ...(hasPermission(PERMISSIONS.VISITOR_ANALYTICS_VIEW)
      ? [{
          title: "Visitor analytics",
          description: "Review website traffic, active visitors, and popular pages.",
          href: routes.adminVisitorAnalytics,
          icon: Activity,
        }]
      : []),
  ]

  return (
    <div className="flex flex-col gap-7">
      <section className="relative isolate overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[42%] bg-accent/70 lg:block" />
        <div className="grid min-h-[260px] lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col items-start justify-center p-6 sm:p-9 lg:p-11">
            <Badge variant="outline" className="mb-5 gap-1.5 border-primary/20 bg-primary/5 text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              Summit Lab administration
            </Badge>
            <h1 className="page-title max-w-xl">Welcome back, {firstName}</h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
              Your workspace for research, programmes, and Summit Lab content.
            </p>
            {user && <p className="mt-6 text-xs text-muted-foreground">Signed in as {user.fullName}</p>}
          </div>
          <div aria-hidden="true" className="relative hidden min-h-[260px] items-center justify-center overflow-hidden lg:flex">
            <div className="absolute size-[250px] rounded-full border border-primary/10" />
            <div className="absolute size-[190px] rounded-full border border-primary/15" />
            <div className="absolute size-[130px] rounded-full border border-primary/20" />
            <div className="absolute right-[18%] top-[20%] size-3 rounded-full bg-brand shadow-[0_0_0_8px_oklch(0.87_0.2_127/0.16)]" />
            <div className="absolute bottom-[24%] left-[20%] size-2 rounded-full bg-primary/70" />
            <div className="relative flex size-32 items-center justify-center rounded-[1.75rem] border border-white/80 bg-white/80 shadow-[0_24px_70px_-24px_oklch(0.25_0.055_156/0.3)] backdrop-blur">
              <BrandMark className="size-[4.5rem] rounded-2xl" />
            </div>
            <div className="absolute bottom-[14%] right-[10%] flex items-center gap-3 rounded-xl border bg-background/95 px-4 py-3 shadow-lg">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ClipboardList className="size-5" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold">One connected workspace</span>
                <span className="block text-xs text-muted-foreground">Your tools, in one place</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="admin-modules-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="admin-modules-title" className="text-lg font-semibold tracking-tight">Your workspace</h2>
            <p className="mt-1 text-sm text-muted-foreground">Open a module to continue managing Summit Lab.</p>
          </div>
          <span className="text-xs text-muted-foreground">{modules.length} available {modules.length === 1 ? "module" : "modules"}</span>
        </div>

        {modules.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {modules.map((module) => (
              <Card key={module.title} className="group flex h-full flex-col border-border/80 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
                <CardHeader className="flex-1">
                  <div className="mb-1 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <module.icon className="size-5" />
                  </div>
                  <CardTitle className="text-base">{module.title}</CardTitle>
                  <CardDescription className="leading-6">{module.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Button size="sm" render={<Link to={module.href} />}>
                    Open module <ArrowRight data-icon="inline-end" />
                  </Button>
                  {module.actions?.map((action) => (
                    <Button key={action.label} size="sm" variant="outline" render={<Link to={action.href} />}>
                      {action.icon && <action.icon />}
                      {action.label}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8">
              <p className="font-medium">No application modules are available to your account</p>
              <p className="mt-1 text-sm text-muted-foreground">Your permissions are managed by the Summit Lab administrator.</p>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  )
}
