import { MountainSnow } from "lucide-react"
import { cn } from "@/shared/utils/utils"

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-[inset_0_-3px_0_oklch(0_0_0/0.15),0_6px_16px_-6px_oklch(0.6_0.2_128/0.7)]",
        className,
      )}
    >
      <MountainSnow className="size-[55%]" strokeWidth={2.25} />
    </span>
  )
}

export function BrandLogo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className={cn("text-base font-semibold tracking-tight", inverted ? "text-forest-foreground" : "text-foreground")}>
          Summit Lab
        </span>
        <span className={cn("text-[11px] font-medium uppercase tracking-[0.18em]", inverted ? "text-forest-muted" : "text-muted-foreground")}>
          Admin Console
        </span>
      </span>
    </span>
  )
}
