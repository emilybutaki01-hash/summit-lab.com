import { MotionConfig, motion } from "motion/react"
import { BrandLogo } from "@/shared/components/branding/brand-mark"
import { LoginShowcase } from "./login-showcase"

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-0 h-svh">
            <LoginShowcase />
          </div>
        </aside>
        <main className="relative flex flex-col bg-background">
          <div className="relative flex items-center justify-between p-6 lg:hidden">
            <BrandLogo />
          </div>
          <div className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-md rounded-3xl border bg-card p-7 shadow-md sm:p-9"
            >
              <div className="mb-7 flex flex-col gap-2">
                <h1 className="text-balance text-2xl font-semibold tracking-tight">{title}</h1>
                <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
              {children}
            </motion.div>
          </div>
          <footer className="relative flex flex-col items-center justify-between gap-2 px-6 pb-6 text-xs text-muted-foreground sm:flex-row">
            <span>{"© 2026 Summit Lab. All rights reserved."}</span>
            {footer ?? <span>Protected by encrypted, HttpOnly sessions</span>}
          </footer>
        </main>
      </div>
    </MotionConfig>
  )
}
