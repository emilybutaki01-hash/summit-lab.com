export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
}

export function humanize(code: string) {
  return code
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

export function formatDateTime(value?: string | null) {
  if (!value) return "Not provided"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date)
}

export function greeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

export function format(date: Date, pattern: string) {
  const pad = (value: number) => String(value).padStart(2, "0")
  const month = date.toLocaleString("en", { month: "short" })
  return pattern
    .replace("yyyy", String(date.getFullYear()))
    .replace("dd", pad(date.getDate()))
    .replace("MMM", month)
    .replace("HH", pad(date.getHours()))
    .replace("mm", pad(date.getMinutes()))
}
