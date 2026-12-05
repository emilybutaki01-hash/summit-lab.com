import { Spinner } from "@/shared/components/ui/spinner"
import { BrandMark } from "../branding/brand-mark"

export function FullScreenLoader({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-svh flex-col items-center justify-center gap-5 bg-background">
      <BrandMark className="size-12" />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner />
        <span>{label}</span>
      </div>
    </div>
  )
}
