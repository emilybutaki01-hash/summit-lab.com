import { useLocation } from "react-router-dom"
import { useVisitorTracker } from "../hooks/use-visitor-tracker"

export function VisitorTracker({ enabled = true }: { enabled?: boolean }) {
  const location = useLocation()
  useVisitorTracker(location.pathname, enabled)
  return null
}
