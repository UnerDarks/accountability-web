import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FinancialAreaChart } from "../charts/financial-area-chart"

export function FinancialTrendsCard() {
  const chartData = [
    { month: "Jan", revenue: 1100000, expenses: 600000 },
    { month: "Feb", revenue: 1500000, expenses: 800000 },
    { month: "Mar", revenue: 1700000, expenses: 1100000 },
    { month: "Apr", revenue: 2200000, expenses: 1150000 },
    { month: "May", revenue: 2600000, expenses: 1300000 },
    { month: "Jun", revenue: 2800000, expenses: 1350000 },
    { month: "Jul", revenue: 3200000, expenses: 1500000 },
    { month: "Aug", revenue: 3500000, expenses: 1850000 },
    { month: "Sep", revenue: 3800000, expenses: 2000000 },
    { month: "Oct", revenue: 4500000, expenses: 2100000 },
  ]
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Financial Trends</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <FinancialAreaChart data={chartData} />
      </CardContent>
    </Card>
  )
}
