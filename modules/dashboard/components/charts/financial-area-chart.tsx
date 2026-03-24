import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { compactCurrency } from "@/utils/compact-currency"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { MonthlyTotal } from "../../model/DashboardModel"

interface Props {
  data: MonthlyTotal[]
}

const config = {
  total: {
    label: "Total submetido",
    color: "var(--chart-1)",
  },
  approved: {
    label: "Aprovado",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

export function FinancialAreaChart({ data }: Props) {
  return (
    <ChartContainer config={config}>
      <AreaChart
        accessibilityLayer
        data={data}
        margin={{ left: 10, right: 10, top: 10 }}
      >
        <CartesianGrid
          vertical={false}
          strokeDasharray="4 4"
          stroke="#94a3b8"
          strokeOpacity={0.6}
        />

        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={10}
        />

        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          tickFormatter={(v) => compactCurrency(v)}
        />

        <ChartTooltip
          cursor={{ strokeDasharray: "3 3" }}
          content={<ChartTooltipContent />}
        />

        <defs>
          <linearGradient id="fillTotal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="var(--color-total)"    stopOpacity={0.8} />
            <stop offset="95%" stopColor="var(--color-total)"    stopOpacity={0.1} />
          </linearGradient>
          <linearGradient id="fillApproved" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="var(--color-approved)" stopOpacity={0.8} />
            <stop offset="95%" stopColor="var(--color-approved)" stopOpacity={0.1} />
          </linearGradient>
        </defs>

        <Area
          dataKey="approved"
          type="monotone"
          fill="url(#fillApproved)"
          stroke="var(--color-approved)"
          fillOpacity={0.4}
          strokeWidth={2}
          dot={{ r: 3, strokeWidth: 2 }}
        />

        <Area
          dataKey="total"
          type="monotone"
          fill="url(#fillTotal)"
          stroke="var(--color-total)"
          fillOpacity={0.4}
          strokeWidth={2}
          dot={{ r: 3, strokeWidth: 2, fill: "var(--color-total)" }}
        />
      </AreaChart>
    </ChartContainer>
  )
}
