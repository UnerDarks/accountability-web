import { Card, CardContent } from "@/components/ui/card"
import { compactNumber } from "@/utils/compact-number"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { SparklineChart } from "../charts/sparkline-chart"
import { formatCurrency } from "@/utils/format-currency"
import { compactCurrency } from "@/utils/compact-currency"
import { MiniBarChart } from "../charts/mini-bar-chart"

interface Props {
  title: string
  value: number
  chart?: "bar" | "line" 
  format?: "number" | "currency" | "compact" | "compactCurrency"
  trend?: "positive" | "negative"
  description?: React.ReactNode
}
export function MetricCard({
  title,
  value,
  format = "number",
  trend = "positive",
  description,
  chart,
}: Props) {
  const iconColor = trend === "positive" ? "#3b82f6" : "#ef4444"
  const Icon = trend === "positive" ? ArrowUpRight : ArrowDownRight

  function formatValue(value: number, format?: string) {
    switch (format) {
      case "currency":
        return formatCurrency(value)
      case "compact":
        return compactNumber(value)
      case "compactCurrency":
        return compactCurrency(value)
      default:
        return value.toLocaleString()
    }
  }

  return (
    <Card>
      <CardContent className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>

          <p className="text-3xl font-semibold text-primary">
            {formatValue(value, format)}
          </p>

          {description && (
            <div className="text-sm text-muted-foreground">{description}</div>
          )}
        </div>

        <div className="h-16 w-32">
          {chart === "line" && <SparklineChart trend={trend} />}
          {chart === "bar" && <MiniBarChart trend={trend} />}
        </div>
      </CardContent>
    </Card>
  )
}
