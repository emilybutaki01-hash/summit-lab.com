import { useLayoutEffect } from "react"
import { useLocation } from "react-router-dom"

export function ScrollManager() {
  const location = useLocation()

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual"

    if (!location.hash) {
      window.scrollTo(0, 0)
      return
    }

    const targetId = decodeURIComponent(location.hash.slice(1))
    let attempts = 0
    let frame = 0
    const scrollToTarget = () => {
      const target = document.getElementById(targetId)
      if (target) {
        target.scrollIntoView({ block: "start" })
      } else if (attempts++ < 60) {
        frame = window.requestAnimationFrame(scrollToTarget)
      }
    }

    frame = window.requestAnimationFrame(scrollToTarget)
    return () => window.cancelAnimationFrame(frame)
  }, [location.key, location.hash])

  return null
}
