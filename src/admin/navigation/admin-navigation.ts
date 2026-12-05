import { Activity, BriefcaseBusiness, ClipboardList, Images, KeyRound, LayoutDashboard, Newspaper, type LucideIcon } from "lucide-react"
import { routes } from "@/config/routes.config"
import { PERMISSIONS, type PermissionCode } from "@/config/permissions.config"

export interface AdminNavigationItem {
  title: string
  href?: string
  icon: LucideIcon
  visible?: boolean
}

export function getAdminNavigation(hasPermission: (permission: PermissionCode) => boolean) {
  return {
    workspace: [
      { title: "Home", href: routes.dashboard, icon: LayoutDashboard },
      {
        title: "Survey Dashboard",
        href: routes.surveyDashboard,
        icon: ClipboardList,
        visible: hasPermission(PERMISSIONS.SURVEY_VIEW),
      },
      {
        title: "Surveys",
        href: routes.surveys,
        icon: ClipboardList,
        visible: hasPermission(PERMISSIONS.SURVEY_VIEW),
      },
      {
        title: "Trainings",
        href: routes.adminTrainings,
        icon: ClipboardList,
        visible: hasPermission(PERMISSIONS.TRAINING_VIEW),
      },
      {
        title: "Consultancy",
        href: routes.adminConsulting,
        icon: BriefcaseBusiness,
        visible: hasPermission(PERMISSIONS.CONSULTING_VIEW),
      },
      {
        title: "Visitor analytics",
        href: routes.adminVisitorAnalytics,
        icon: Activity,
        visible: hasPermission(PERMISSIONS.VISITOR_ANALYTICS_VIEW),
      },
      { title: "Blog", href: routes.adminBlog, icon: Newspaper },
      {
        title: "Gallery",
        href: routes.adminGallery,
        icon: Images,
        visible: hasPermission(PERMISSIONS.GALLERY_VIEW),
      },
    ] satisfies AdminNavigationItem[],
    account: [
      { title: "Change password", href: routes.changePassword, icon: KeyRound },
    ] satisfies AdminNavigationItem[],
  }
}
