import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Images,
  KeyRound,
  LayoutDashboard,
  Newspaper,
  type LucideIcon,
} from "lucide-react"
import { routes } from "@/config/routes.config"
import { PERMISSIONS, type PermissionCode } from "@/config/permissions.config"

export interface AdminNavigationItem {
  title: string
  href?: string
  icon: LucideIcon
  visible?: boolean
  exact?: boolean
}

export interface AdminNavigationGroup {
  label: string
  items: AdminNavigationItem[]
}

export function getAdminNavigation(
  hasPermission: (permission: PermissionCode) => boolean,
): AdminNavigationGroup[] {
  return [
    {
      label: "Overview",
      items: [{ title: "Home", href: routes.dashboard, icon: LayoutDashboard, exact: true }],
    },
    {
      label: "Research",
      items: [
        {
          title: "Survey dashboard",
          href: routes.surveyDashboard,
          icon: BarChart3,
          visible: hasPermission(PERMISSIONS.SURVEY_VIEW),
          exact: true,
        },
        {
          title: "Surveys",
          href: routes.surveys,
          icon: ClipboardList,
          visible: hasPermission(PERMISSIONS.SURVEY_VIEW),
        },
      ],
    },
    {
      label: "Operations",
      items: [
        {
          title: "Consultancy",
          href: routes.adminConsulting,
          icon: BriefcaseBusiness,
          visible: hasPermission(PERMISSIONS.CONSULTING_VIEW),
        },
        {
          title: "Trainings",
          href: routes.adminTrainings,
          icon: GraduationCap,
          visible: hasPermission(PERMISSIONS.TRAINING_VIEW),
        },
        {
          title: "Events",
          href: routes.adminEvents,
          icon: CalendarDays,
          visible: hasPermission(PERMISSIONS.EVENT_VIEW),
        },
      ],
    },
    {
      label: "Content",
      items: [
        {
          title: "Blog",
          href: routes.adminBlog,
          icon: Newspaper,
          visible: hasPermission(PERMISSIONS.BLOG_VIEW),
        },
        {
          title: "Gallery",
          href: routes.adminGallery,
          icon: Images,
          visible: hasPermission(PERMISSIONS.GALLERY_VIEW),
        },
      ],
    },
    {
      label: "Insights",
      items: [
        {
          title: "Visitor analytics",
          href: routes.adminVisitorAnalytics,
          icon: Activity,
          visible: hasPermission(PERMISSIONS.VISITOR_ANALYTICS_VIEW),
        },
      ],
    },
    {
      label: "Account",
      items: [{ title: "Change password", href: routes.changePassword, icon: KeyRound }],
    },
  ]
}
