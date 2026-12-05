import { BookOpenCheck, CalendarCheck2, CircleDollarSign, Users, type LucideIcon } from "lucide-react"

export interface StatItem {
  label: string
  value: string
  change: string
  trend: "up" | "down"
  hint: string
  icon: LucideIcon
}

export const STATS: StatItem[] = [
  { label: "Active learners", value: "12,480", change: "+8.2%", trend: "up", hint: "vs. last month", icon: Users },
  { label: "Courses in progress", value: "342", change: "+12", trend: "up", hint: "new this month", icon: BookOpenCheck },
  { label: "Consultations booked", value: "1,126", change: "-2.4%", trend: "down", hint: "vs. last month", icon: CalendarCheck2 },
  { label: "Revenue", value: "$284.6k", change: "+18.9%", trend: "up", hint: "quarter to date", icon: CircleDollarSign },
]

export const ENROLMENT_TREND = [
  { month: "Jan", enrolments: 820, completions: 540 },
  { month: "Feb", enrolments: 910, completions: 610 },
  { month: "Mar", enrolments: 1040, completions: 700 },
  { month: "Apr", enrolments: 980, completions: 760 },
  { month: "May", enrolments: 1180, completions: 820 },
  { month: "Jun", enrolments: 1260, completions: 910 },
  { month: "Jul", enrolments: 1210, completions: 980 },
  { month: "Aug", enrolments: 1380, completions: 1020 },
  { month: "Sep", enrolments: 1520, completions: 1110 },
  { month: "Oct", enrolments: 1490, completions: 1190 },
  { month: "Nov", enrolments: 1660, completions: 1260 },
]

export const DEPARTMENT_LOAD = [
  { department: "Leadership", hours: 1840 },
  { department: "Engineering", hours: 1520 },
  { department: "Sales", hours: 1210 },
  { department: "Operations", hours: 980 },
  { department: "People", hours: 760 },
]

export const ACTIVITY = [
  { name: "Amara Okafor", action: "completed", target: "Strategic Leadership II", time: "4 min ago" },
  { name: "Daniel Reyes", action: "booked a consultation with", target: "Priya Nair", time: "18 min ago" },
  { name: "Lena Fischer", action: "was assigned the role", target: "Instructor", time: "1 hr ago" },
  { name: "Marcus Chen", action: "published course", target: "Data Literacy Foundations", time: "3 hr ago" },
  { name: "Sofia Alvarez", action: "enrolled 24 staff in", target: "Customer Excellence", time: "Yesterday" },
]

export type SessionStatus = "Confirmed" | "Filling" | "Waitlist" | "Draft"

export const SESSIONS: Array<{
  program: string
  instructor: string
  department: string
  date: string
  seats: number
  capacity: number
  status: SessionStatus
}> = [
  { program: "Executive Presence", instructor: "Priya Nair", department: "Leadership", date: "Dec 2", seats: 18, capacity: 20, status: "Confirmed" },
  { program: "Cloud Architecture Bootcamp", instructor: "Marcus Chen", department: "Engineering", date: "Dec 4", seats: 26, capacity: 40, status: "Filling" },
  { program: "Negotiation Mastery", instructor: "Elena Rossi", department: "Sales", date: "Dec 8", seats: 30, capacity: 30, status: "Waitlist" },
  { program: "Lean Operations", instructor: "Tom Becker", department: "Operations", date: "Dec 11", seats: 9, capacity: 24, status: "Filling" },
  { program: "Inclusive Hiring", instructor: "Grace Kim", department: "People", date: "Dec 15", seats: 0, capacity: 25, status: "Draft" },
]
