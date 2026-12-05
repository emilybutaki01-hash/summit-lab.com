export function sanitizeVisitorPath(pathname: string): string {
  const path = pathname.split(/[?#]/, 1)[0].trim()
  if (!path.startsWith("/")) return "/"
  return path.slice(0, 500)
}
