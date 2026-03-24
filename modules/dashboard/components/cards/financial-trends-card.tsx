import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { MonthlyTotal } from "../../model/DashboardModel"
import { FinancialAreaChart } from "../charts/financial-area-chart"

interface Props {
  data: MonthlyTotal[]
  isLoading?: boolean
}

export function FinancialTrendsCard({ data, isLoading }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolução Mensal</CardTitle>
        <p className="text-xs text-muted-foreground">
          Valor total submetido vs aprovado nos últimos 12 meses
        </p>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="flex h-52 items-end gap-2 px-4 pb-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton
                key={i}
                className="flex-1 rounded-sm"
                style={{ height: `${30 + Math.random() * 60}%` }}
              />
            ))}
          </div>
        ) : (
          <FinancialAreaChart data={data} />
        )}
      </CardContent>
    </Card>
  )
}
