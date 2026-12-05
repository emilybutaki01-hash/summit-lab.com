import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar"
import { Badge } from "@/shared/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Progress } from "@/shared/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/tables/table"
import { initials } from "@/shared/utils/format"
import { ACTIVITY, SESSIONS, type SessionStatus } from "./dashboard-data"

const STATUS_VARIANT: Record<SessionStatus, "default" | "secondary" | "outline" | "destructive"> = {
  Confirmed: "default",
  Filling: "secondary",
  Waitlist: "destructive",
  Draft: "outline",
}

export function ActivityFeed() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
        <CardDescription>Latest events across your organisation</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-5">
          {ACTIVITY.map((item) => (
            <li key={`${item.name}-${item.time}`} className="flex items-start gap-3">
              <Avatar className="size-9">
                <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                  {initials(item.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-pretty text-sm leading-snug">
                  <span className="font-medium">{item.name}</span>{" "}
                  <span className="text-muted-foreground">{item.action}</span>{" "}
                  <span className="font-medium">{item.target}</span>
                </p>
                <span className="text-xs text-muted-foreground">{item.time}</span>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export function UpcomingSessions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming sessions</CardTitle>
        <CardDescription>Instructor-led programs scheduled for the next three weeks</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Program</TableHead>
              <TableHead className="hidden md:table-cell">Department</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="hidden sm:table-cell">Seats</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SESSIONS.map((session) => (
              <TableRow key={session.program}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{session.program}</span>
                    <span className="text-xs text-muted-foreground">{session.instructor}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{session.department}</TableCell>
                <TableCell className="tabular-nums">{session.date}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  <div className="flex min-w-32 items-center gap-2">
                    <Progress
                      value={(session.seats / session.capacity) * 100}
                      aria-label={`${session.seats} of ${session.capacity} seats filled`}
                      className="flex-1"
                    />
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {session.seats}/{session.capacity}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={STATUS_VARIANT[session.status]}>{session.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
