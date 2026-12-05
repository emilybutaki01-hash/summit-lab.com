import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/shared/components/ui/chart"
import { DEPARTMENT_LOAD, ENROLMENT_TREND } from "./dashboard-data"

const trendConfig = {
  enrolments: { label: "Enrolments", color: "var(--chart-1)" },
  completions: { label: "Completions", color: "var(--chart-2)" },
} satisfies ChartConfig

const loadConfig = {
  hours: { label: "Learning hours", color: "var(--chart-1)" },
} satisfies ChartConfig

export function EnrolmentChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Enrolments vs. completions</CardTitle>
        <CardDescription>Monthly learner activity across all programs in 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={trendConfig} className="aspect-auto h-72 w-full">
          <AreaChart data={ENROLMENT_TREND} margin={{ left: 0, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="fill-enrolments" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-enrolments)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-enrolments)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="fill-completions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-completions)" stopOpacity={0.45} />
                <stop offset="95%" stopColor="var(--color-completions)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} width={40} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
            <Area dataKey="enrolments" type="monotone" stroke="var(--color-enrolments)" strokeWidth={2} fill="url(#fill-enrolments)" />
            <Area dataKey="completions" type="monotone" stroke="var(--color-completions)" strokeWidth={2} fill="url(#fill-completions)" />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function DepartmentChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Learning hours by department</CardTitle>
        <CardDescription>Last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={loadConfig} className="aspect-auto h-72 w-full">
          <BarChart data={DEPARTMENT_LOAD} layout="vertical" margin={{ left: 8, right: 8 }}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" hide />
            <YAxis dataKey="department" type="category" tickLine={false} axisLine={false} width={84} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Bar dataKey="hours" fill="var(--color-hours)" radius={8} barSize={22} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
