import { Bar, BarChart, Cell, ResponsiveContainer } from "recharts"

interface Props {
  trend?: "positive" | "negative"
}
export function MiniBarChart({ trend = "positive" }: Props) {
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

  const colors =
  trend === "positive"
    ? ["#c7d2fe", "#bfdbfe", "#93c5fd", "#60a5fa", "#3b82f6", "#60a5fa"]
    : ["#fecaca", "#fca5a5", "#f87171", "#ef4444", "#dc2626", "#ef4444"]

  const data = trend === "positive" ? positiveData : negativeData
  
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <Bar dataKey="value" radius={[2, 2, 0, 0]}>
          {data.map((_, index) => (
            <Cell key={index} fill={colors[index]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
