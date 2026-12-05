import { motion } from "motion/react"
import { TrendingDown, TrendingUp } from "lucide-react"
import { Badge } from "@/shared/components/ui/badge"
import { Card, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { STATS } from "./dashboard-data"

export function StatCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {STATS.map((stat, index) => {
        const Icon = stat.icon
        const TrendIcon = stat.trend === "up" ? TrendingUp : TrendingDown
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3 }}
          >
            <Card className="relative h-full overflow-hidden">
              {index === 0 && (
                <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-brand/30 blur-2xl" />
              )}
              <CardHeader className="relative gap-4">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <Badge variant={stat.trend === "up" ? "secondary" : "outline"}>
                    <TrendIcon data-icon="inline-start" />
                    {stat.change}
                  </Badge>
                </div>
                <div className="flex flex-col gap-1">
                  <CardDescription>{stat.label}</CardDescription>
                  <CardTitle className="text-3xl font-semibold tabular-nums tracking-tight">{stat.value}</CardTitle>
                  <span className="text-xs text-muted-foreground">{stat.hint}</span>
                </div>
              </CardHeader>
            </Card>
          </motion.div>
        )
      })}
    </div>
  )
}
