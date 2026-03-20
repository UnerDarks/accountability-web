import { Area, AreaChart, ResponsiveContainer } from "recharts"

interface Props {
  trend?: "positive" | "negative"
}

export function SparklineChart({ trend = "negative" }: Props) {
  const positiveData = [
    { value: 100 },
    { value: 200 },
    { value: 150 },
    { value: 300 },
    { value: 250 },
    { value: 400 },
  ]

  const negativeData = [
    { value: 400 },
    { value: 250 },
    { value: 300 },
    { value: 150 },
    { value: 200 },
    { value: 100 },
  ]

  const color = trend === "positive" ? "#3b82f6" : "#ef4444"
  const data = trend === "positive" ? positiveData : negativeData
  const gradientId = `sparkGradient-${trend}`

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>

        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={3}
          fill={`url(#${gradientId})`}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}