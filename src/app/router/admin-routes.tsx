import { lazy } from "react"
import type { RouteObject } from "react-router-dom"
import { RedirectIfAuthenticated, RequireAuth, RequirePermission } from "@/features/auth/components/auth-guards"
import type { SignOutReason } from "@/features/auth/types"
import { PERMISSIONS } from "@/config/permissions.config"
import { routes } from "@/config/routes.config"
import { RouteSuspense } from "./RouteSuspense"

const AuthShell = lazy(() => import("@/features/auth/components/auth-shell").then(({ AuthShell }) => ({ default: AuthShell })))
const ChangePasswordForm = lazy(() => import("@/features/auth/components/change-password-form").then(({ ChangePasswordForm }) => ({ default: ChangePasswordForm })))
const LoginPage = lazy(() => import("@/features/auth/components/login-page").then(({ LoginPage }) => ({ default: LoginPage })))
const AdminLayout = lazy(() => import("@/admin/layouts/AdminLayout").then(({ AdminLayout }) => ({ default: AdminLayout })))
const DashboardPage = lazy(() => import("@/admin/pages/DashboardPage").then(({ DashboardPage }) => ({ default: DashboardPage })))
const SurveyCreate = lazy(() => import("@/features/surveys/pages/survey-create").then(({ SurveyCreate }) => ({ default: SurveyCreate })))
const SurveyDashboard = lazy(() => import("@/features/surveys/pages/survey-dashboard").then(({ SurveyDashboard }) => ({ default: SurveyDashboard })))
const SurveyDetail = lazy(() => import("@/features/surveys/pages/survey-detail").then(({ SurveyDetail }) => ({ default: SurveyDetail })))
const SurveyList = lazy(() => import("@/features/surveys/pages/survey-list").then(({ SurveyList }) => ({ default: SurveyList })))
const TrainingManagementPage = lazy(() => import("@/admin/pages/trainings/TrainingManagementPage"))
const TrainingCreatePage = lazy(() => import("@/admin/pages/trainings/TrainingCreatePage"))
const TrainingEditPage = lazy(() => import("@/admin/pages/trainings/TrainingEditPage"))
const TrainingPreviewPage = lazy(() => import("@/admin/pages/trainings/TrainingPreviewPage"))
const EventsManagementPage = lazy(() => import("@/admin/pages/events/EventsManagementPage"))
const ConsultingManagementPage = lazy(() => import("@/admin/pages/consulting/ConsultingManagementPage"))
const VisitorAnalyticsPage = lazy(() => import("@/features/visitors/pages/admin/VisitorAnalyticsPage"))
const GalleryManagementPage = lazy(() => import("@/admin/pages/GalleryManagementPage"))
const BlogDashboardPage = lazy(() => import("@/features/blog/pages/admin/BlogDashboardPage"))
const ArticleCreatePage = lazy(() => import("@/features/blog/pages/admin/ArticleCreatePage"))
const ArticleEditPage = lazy(() => import("@/features/blog/pages/admin/ArticleEditPage"))
const ArticlePreviewPage = lazy(() => import("@/features/blog/pages/admin/ArticlePreviewPage"))

const signOutReasons: SignOutReason[] = ["session_expired", "idle", "password_changed", "signed_out", "signed_out_all"]

function getSignOutReason(): SignOutReason | undefined {
  const reason = new URLSearchParams(window.location.search).get("reason")
  return signOutReasons.find((item) => item === reason)
}

export const adminRoutes: RouteObject[] = [
  {
    path: routes.login,
    element: (
      <RouteSuspense>
        <RedirectIfAuthenticated>
          <LoginPage reason={getSignOutReason()} />
        </RedirectIfAuthenticated>
      </RouteSuspense>
    ),
  },
  {
    path: routes.changePassword,
    element: (
      <RouteSuspense>
        <RequireAuth>
          <AuthShell
            title="Set a new password"
            description="Choose a strong password you haven't used before. It must satisfy every requirement below."
          >
            <ChangePasswordForm />
          </AuthShell>
        </RequireAuth>
      </RouteSuspense>
    ),
  },
  {
    path: routes.dashboard,
    element: (
      <RequireAuth>
        <RouteSuspense>
          <AdminLayout title="Home"><DashboardPage /></AdminLayout>
        </RouteSuspense>
      </RequireAuth>
    ),
  },
  {
    path: routes.surveyDashboard,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.SURVEY_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Survey Dashboard"><SurveyDashboard /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.surveys,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.SURVEY_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Surveys"><SurveyList /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.createSurvey,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.SURVEY_CREATE}>
          <RouteSuspense>
            <AdminLayout title="Create survey"><SurveyCreate /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.surveyDetails,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.SURVEY_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Survey details"><SurveyDetail /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.adminTrainings,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.TRAINING_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Training management"><TrainingManagementPage /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.adminEvents,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.EVENT_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Events management"><EventsManagementPage /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.createTraining,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.TRAINING_CREATE}>
          <RouteSuspense>
            <AdminLayout title="Create training"><TrainingCreatePage /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.editTraining,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.TRAINING_UPDATE}>
          <RouteSuspense>
            <AdminLayout title="Edit training"><TrainingEditPage /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.previewTraining,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.TRAINING_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Training preview"><TrainingPreviewPage /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.adminConsulting,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.CONSULTING_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Consultancy"><ConsultingManagementPage /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.adminGallery,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.GALLERY_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Gallery management"><GalleryManagementPage /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.adminVisitorAnalytics,
    element: (
      <RequireAuth>
        <RequirePermission permission={PERMISSIONS.VISITOR_ANALYTICS_VIEW}>
          <RouteSuspense>
            <AdminLayout title="Visitor analytics"><VisitorAnalyticsPage /></AdminLayout>
          </RouteSuspense>
        </RequirePermission>
      </RequireAuth>
    ),
  },
  {
    path: routes.adminBlog,
    element: (
      <RequireAuth>
        <RouteSuspense>
          <AdminLayout title="Blog"><BlogDashboardPage /></AdminLayout>
        </RouteSuspense>
      </RequireAuth>
    ),
  },
  {
    path: routes.createBlogArticle,
    element: (
      <RequireAuth>
        <RouteSuspense>
          <AdminLayout title="Create article"><ArticleCreatePage /></AdminLayout>
        </RouteSuspense>
      </RequireAuth>
    ),
  },
  {
    path: routes.editBlogArticle,
    element: (
      <RequireAuth>
        <RouteSuspense>
          <AdminLayout title="Edit article"><ArticleEditPage /></AdminLayout>
        </RouteSuspense>
      </RequireAuth>
    ),
  },
  {
    path: routes.previewBlogArticle,
    element: (
      <RequireAuth>
        <RouteSuspense>
          <AdminLayout title="Article preview"><ArticlePreviewPage /></AdminLayout>
        </RouteSuspense>
      </RequireAuth>
    ),
  },
]
