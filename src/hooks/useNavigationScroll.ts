import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"

type HeaderHeight = () => number

const SECTION_SELECTOR = "[id^='home-'], #footer"

export function useHashScroll(getHeaderHeight: HeaderHeight) {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) return

    const id = decodeURIComponent(location.hash.slice(1))
    let frame = 0
    let attempts = 0

    const scrollToHash = () => {
      const target = document.getElementById(id)
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - getHeaderHeight()
        window.scrollTo({
          top: Math.max(0, top),
          behavior: location.state?.scrollBehavior === "smooth" ? "smooth" : "auto",
        })
        return
      }

      if (attempts++ < 60) frame = window.requestAnimationFrame(scrollToHash)
    }

    frame = window.requestAnimationFrame(scrollToHash)
    return () => window.cancelAnimationFrame(frame)
  }, [getHeaderHeight, location.hash, location.key, location.state])
}

export function useScrollSpy(enabled: boolean, getHeaderHeight: HeaderHeight) {
  const [activeSection, setActiveSection] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) {
      setActiveSection(null)
      return
    }

    const updateActiveSection = () => {
      const offset = getHeaderHeight() + 24
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>(SECTION_SELECTOR),
      )
      const current = sections.reduce<HTMLElement | null>((active, section) => {
        return section.getBoundingClientRect().top <= offset ? section : active
      }, null)

      setActiveSection(current?.id ?? sections[0]?.id ?? null)
    }

    updateActiveSection()
    window.addEventListener("scroll", updateActiveSection, { passive: true })
    window.addEventListener("resize", updateActiveSection)
    return () => {
      window.removeEventListener("scroll", updateActiveSection)
      window.removeEventListener("resize", updateActiveSection)
    }
  }, [enabled, getHeaderHeight])

  return activeSection
}
