import { useEffect, useState } from "react"
import { trainingsService } from "../api/trainings-service"
import type { Training } from "../types"

export function useTrainings() {
  const [trainings, setTrainings] = useState<Training[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    trainingsService
      .list()
      .then((records) => {
        if (active) setTrainings(records)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load training programmes.")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { trainings, setTrainings, loading, error, setError }
}