import { Activity, GraduationCap, ShieldCheck, TrendingUp, Users } from "lucide-react"
import { BrandLogo } from "@/shared/components/branding/brand-mark"

const BARS = [38, 54, 46, 68, 60, 82, 74, 92]

export function LoginShowcase() {
  return (
    <div className="flex h-full flex-col justify-between bg-forest p-8 text-forest-foreground xl:p-12">
      <BrandLogo inverted />

      <div aria-hidden="true" className="my-10 flex flex-col gap-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-widest text-forest-muted">Program growth</span>
            <span className="flex items-center gap-1 rounded-full bg-brand/15 px-2 py-0.5 text-xs font-semibold text-brand">
              <TrendingUp className="size-3" />
              24%
            </span>
          </div>
          <div className="mt-6 flex h-32 items-end gap-2">
            {BARS.map((height, index) => (
              <span
                key={height + index}
                style={{ height: `${height}%` }}
                className={index === BARS.length - 1 ? "flex-1 rounded-sm bg-brand" : "flex-1 rounded-sm bg-white/15"}
              />
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-brand text-brand-foreground">
                <Users className="size-5" />
              </span>
              <div className="flex flex-col">
                <span className="text-xl font-semibold tabular-nums leading-none">12,480</span>
                <span className="mt-1 text-xs text-forest-muted">Active learners</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-forest-muted">
              <Activity className="size-3.5 text-brand" />
              Live activity
            </div>
            <div className="mt-3 flex flex-col gap-2">
              {[
                { icon: GraduationCap, label: "Leadership cohort completed", time: "2m" },
                { icon: ShieldCheck, label: "Access review approved", time: "9m" },
              ].map(({ icon: Icon, label, time }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon aria-hidden="true" className="size-3.5 shrink-0 text-brand" />
                  <span className="flex-1 truncate text-xs">{label}</span>
                  <span className="text-[11px] text-forest-muted">{time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h2 className="max-w-md text-balance text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            Guide every team from base camp to summit.
          </h2>
          <p className="max-w-md text-pretty text-sm leading-relaxed text-forest-muted">
            One secure console for people, programs and permissions across the Summit Lab organisation.
          </p>
        </div>
        <dl className="grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
          {[
            ["99.98%", "Uptime"],
            ["SOC 2", "Aligned"],
            ["7", "Access roles"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="order-2 text-xs text-forest-muted">{label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
