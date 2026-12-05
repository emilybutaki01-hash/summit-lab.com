import { Suspense, type ReactNode } from "react"
import { FullScreenLoader } from "@/shared/components/feedback/full-screen-loader"

export function RouteSuspense({ children }: { children: ReactNode }) {
  return <Suspense fallback={<FullScreenLoader label="Loading page" />}>{children}</Suspense>
}
