import { useRef } from "react"
import { useReducedMotion, useScroll, useTransform } from "motion/react"

export function useSectionParallax<T extends HTMLElement>(distance = 24) {
  const ref = useRef<T>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance])
  const prefersReducedMotion = useReducedMotion() ?? false

  return { ref, style: prefersReducedMotion ? undefined : { y } }
}
