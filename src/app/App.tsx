import { Navigate, useRoutes } from "react-router-dom"
import { adminRoutes } from "@/app/router/admin-routes"
import { websiteRoutes } from "@/app/router/website-routes"
import { ScrollManager } from "@/app/router/ScrollManager"
import { routes } from "@/config/routes.config"

export function App() {
  const route = useRoutes([
    ...websiteRoutes,
    ...adminRoutes,
    { path: "*", element: <Navigate to={routes.home} replace /> },
  ])

  return (
    <>
      <ScrollManager />
      {route}
    </>
  )
}
