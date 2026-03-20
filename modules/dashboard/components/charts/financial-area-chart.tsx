import {
    ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { compactNumber } from "@/utils/compact-number"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

interface Props {
    data: Object[];
}

export function FinancialAreaChart({ data }: Props) {
  const config = {
    revenue: {
      label: "Revenue",
      color: "var(--chart-1)",
    },
    expenses: {
      label: "Expense",
      color: "var(--chart-2)",
    },
  } satisfies ChartConfig;

  return (
    <ChartContainer config={config}>
      <AreaChart
        accessibilityLayer
        data={data}
        margin={{
          left: 10,
          right: 10,
          top: 10,
        }}
      >
        {/* Linhas seccionadas */}
        <CartesianGrid
          vertical={false}
          strokeDasharray="4 4"
          stroke="#94a3b8"
          strokeOpacity={0.6}
        />

        {/* eixo X */}
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={10}
        />

        {/* eixo Y na esquerda */}
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          tickFormatter={compactNumber}
        />

        <ChartTooltip
          cursor={{ strokeDasharray: "3 3" }}
          content={<ChartTooltipContent />}
        />

        <defs>
          <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-revenue)"
              stopOpacity={0.8}
            />
            <stop
              offset="95%"
              stopColor="var(--color-revenue)"
              stopOpacity={0.1}
            />
          </linearGradient>

          <linearGradient id="fillExpenses" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-expenses)"
              stopOpacity={0.8}
            />
            <stop
              offset="95%"
              stopColor="var(--color-expenses)"
              stopOpacity={0.1}
            />
          </linearGradient>
        </defs>

        <Area
          dataKey="expenses"
          type="monotone"
          fill="url(#fillExpenses)"
          stroke="var(--color-expenses)"
          fillOpacity={0.4}
          strokeWidth={2}
          dot={{ r: 3, strokeWidth: 2 }}
          stackId="a"
        />

        <Area
          dataKey="revenue"
          type="monotone"
          fill="url(#fillRevenue)"
          stroke="var(--color-revenue)"
          fillOpacity={0.4}
          strokeWidth={2}
          dot={{ r: 3, strokeWidth: 2, fill: "var(--color-revenue)" }}
          stackId="a"
        />
      </AreaChart>
    </ChartContainer>
  )
}
