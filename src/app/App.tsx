import { Navigate, useLocation, useNavigationType, useRoutes } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { adminRoutes } from "@/app/router/admin-routes"
import { websiteRoutes } from "@/app/router/website-routes"
import { ScrollManager } from "@/app/router/ScrollManager"
import { routes } from "@/config/routes.config"

export function App() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const prefersReducedMotion = useReducedMotion() ?? false
  const route = useRoutes([
    ...websiteRoutes,
    ...adminRoutes,
    { path: "*", element: <Navigate to={routes.home} replace /> },
  ])

  return (
    <>
      <ScrollManager />
      <AnimatePresence initial={false} mode="wait" custom={navigationType}>
        <motion.div
          key={location.pathname}
          custom={navigationType}
          initial={prefersReducedMotion ? false : "initial"}
          animate="animate"
          exit={prefersReducedMotion ? undefined : "exit"}
          variants={{
            initial: (type: string) => ({
              opacity: 0,
              x: type === "POP" ? -10 : 10,
            }),
            animate: { opacity: 1, x: 0 },
            exit: (type: string) => ({
              opacity: 0,
              x: type === "POP" ? 10 : -10,
            }),
          }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.22,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {route}
        </motion.div>
      </AnimatePresence>
    </>
  )
}
