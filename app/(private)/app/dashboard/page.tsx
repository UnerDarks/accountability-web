"use client"

import { Button } from "@/components/ui/button"
import { ArrowUpRight, Download, FileText, Upload } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { QuickActionsCard } from "@/modules/dashboard/components/cards/quick-actions-card"
import { MetricCard } from "@/modules/dashboard/components/cards/metric-card"
import { ProgressBar } from "@/modules/dashboard/components/ui/progress-bar"
import { FinancialTrendsCard } from "@/modules/dashboard/components/cards/financial-trends-card"
import { RecentEntriesCard } from "@/modules/dashboard/components/cards/recent-entries-card"

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">
            Visão Geral Prestação de Contas
          </h1>

          <p className="text-sm text-muted-foreground">
            Boa tarde, <strong>Guilherme</strong> · terça-feira, 10 de março de
            2026
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="size-4" />
            Exportar Dados
          </Button>

          <Button size="sm" className="gap-2">
            <FileText className="size-4" />
            Nova Prestação
          </Button>
        </div>
      </div>

      {/* CONTEÚDO */}
      <div className="space-y-4">
        <Card>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <QuickActionsCard />
          </CardContent>
        </Card>

        <div className="grid grid-cols-3 gap-2">
          <MetricCard
            title="Total Revanue"
            value={45000}
            format="compactCurrency"
            chart="line"
            description={
              <div className="flex items-center gap-1">
                <ArrowUpRight className="h-4 w-4 text-green-500" />
                <span className="text-green-500">+12.5%</span>
                <span>from last month</span>
              </div>
            }
          />

          <MetricCard
            title="Total Transactions"
            value={15200}
            format="compact"
            chart="bar"
            description={
              <>
                Daily average:{" "}
                <span className="font-medium text-foreground">506</span>
              </>
            }
          />

          <Card>
            <CardContent className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Reconciliation Rate
                </p>
                <p className="text-3xl font-semibold text-primary">56.7%</p>
                <p className="text-sm text-muted-foreground">
                  Target:{" "}
                  <span className="font-medium text-foreground">99.5%</span>
                </p>
              </div>

              <ProgressBar value={56.7} />
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <FinancialTrendsCard />
          <RecentEntriesCard />
        </div>
      </div>
    </div>
  )
}
