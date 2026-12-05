import { CalendarDays } from "lucide-react"
import { Badge } from "@/shared/components/ui/badge"
import { useAuth } from "@/features/auth/context/auth-provider"
import { greeting, humanize } from "@/shared/utils/format"
import { AccessSummary } from "./AccessSummary"
import { DepartmentChart, EnrolmentChart } from "./DashboardCharts"
import { ActivityFeed, UpcomingSessions } from "./DashboardLists"
import { StatCards } from "./StatCards"

export function DashboardView() {
  const { user } = useAuth()
  const firstName = user?.fullName.split(" ")[0] ?? "there"
  const today = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date())

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays aria-hidden="true" className="size-4" />
            {today}
          </span>
          <h1 className="page-title text-balance">
            {greeting()}, {firstName}
          </h1>
          <p className="text-pretty text-sm text-muted-foreground">
            {"Here's how Summit Lab programs are performing today."}
          </p>
        </div>
        {user && (
          <Badge variant="outline" className="self-start sm:self-auto">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            {humanize(user.accountStatus)}
          </Badge>
        )}
      </div>

      <StatCards />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EnrolmentChart />
        </div>
        <AccessSummary />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <UpcomingSessions />
        </div>
        <ActivityFeed />
      </div>

      <DepartmentChart />
    </div>
  )
}
