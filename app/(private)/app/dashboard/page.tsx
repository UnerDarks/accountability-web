"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  PenLine,
  RefreshCw,
  TrendingUp,
  Upload,
  XCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useDashboardQuery } from "@/modules/dashboard/hooks/use-dashboard-query"
import { FinancialTrendsCard } from "@/modules/dashboard/components/cards/financial-trends-card"
import { RecentEntriesCard } from "@/modules/dashboard/components/cards/recent-entries-card"
import { QuickActionsCard } from "@/modules/dashboard/components/cards/quick-actions-card"

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return "Bom dia"
  if (h < 18) return "Boa tarde"
  return "Boa noite"
}

function getTodayLabel() {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date())
}

function formatCurrencyBR(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

// ─── Status card ───────────────────────────────────────────────────────────────

type StatusCardProps = {
  label: string
  count: number
  icon: React.ReactNode
  color: string
  isLoading?: boolean
}

function StatusCard({ label, count, icon, color, isLoading }: StatusCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-5">
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", color)}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          {isLoading ? (
            <Skeleton className="mt-1 h-7 w-10" />
          ) : (
            <p className="text-2xl font-bold">{count}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Amount card ───────────────────────────────────────────────────────────────

type AmountCardProps = {
  label: string
  value: number
  sub?: string
  icon: React.ReactNode
  iconColor: string
  isLoading?: boolean
}

function AmountCard({ label, value, sub, icon, iconColor, isLoading }: AmountCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between py-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {isLoading ? (
            <Skeleton className="mt-1.5 h-8 w-28" />
          ) : (
            <p className="mt-0.5 text-3xl font-bold tracking-tight text-primary">
              {formatCurrencyBR(value)}
            </p>
          )}
          {sub && (
            <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>
          )}
        </div>
        <div className={cn("flex size-12 items-center justify-center rounded-full", iconColor)}>
          {icon}
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data, isLoading, isError, refetch, isFetching } = useDashboardQuery()

  const username     = data?.username       ?? ""
  const monthly      = data?.monthlyTotals  ?? []
  const recent       = data?.recentAccountabilities ?? []

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-0.5">
          <h1 className="text-xl font-semibold">
            Visão Geral — Prestação de Contas
          </h1>
          <p className="text-sm text-muted-foreground">
            {getGreeting()},{" "}
            {isLoading
              ? <Skeleton className="inline-block h-4 w-20 align-middle" />
              : <strong>{username}</strong>
            }
            {" "}· {getTodayLabel()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
            Atualizar
          </Button>

          <Button size="sm" className="gap-2" asChild>
            <Link href="/app/accountability">
              <FileText className="size-4" />
              Nova Prestação
            </Link>
          </Button>
        </div>
      </div>

      {isError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Erro ao carregar dados do dashboard. Tente atualizar.
        </div>
      )}

      {/* ── Quick Actions ── */}
      <Card>
        <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <QuickActionsCard />
        </CardContent>
      </Card>

      {/* ── Status row ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatusCard
          label="Rascunhos"
          count={data?.draftCount ?? 0}
          icon={<PenLine className="size-5 text-slate-500" />}
          color="bg-slate-100 dark:bg-slate-800"
          isLoading={isLoading}
        />
        <StatusCard
          label="Enviadas"
          count={data?.submittedCount ?? 0}
          icon={<Upload className="size-5 text-blue-500" />}
          color="bg-blue-50 dark:bg-blue-950"
          isLoading={isLoading}
        />
        <StatusCard
          label="Em revisão"
          count={data?.underReviewCount ?? 0}
          icon={<Clock className="size-5 text-amber-500" />}
          color="bg-amber-50 dark:bg-amber-950"
          isLoading={isLoading}
        />
        <StatusCard
          label="Aprovadas"
          count={data?.approvedCount ?? 0}
          icon={<CheckCircle2 className="size-5 text-green-500" />}
          color="bg-green-50 dark:bg-green-950"
          isLoading={isLoading}
        />
        <StatusCard
          label="Rejeitadas"
          count={data?.rejectedCount ?? 0}
          icon={<XCircle className="size-5 text-red-500" />}
          color="bg-red-50 dark:bg-red-950"
          isLoading={isLoading}
        />
      </div>

      {/* ── Amount row ── */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AmountCard
          label="Total Submetido"
          value={data?.totalAmount ?? 0}
          sub={`${data?.totalAccountabilities ?? 0} prestação(ões) no total`}
          icon={<FolderOpen className="size-6 text-primary" />}
          iconColor="bg-primary/10"
          isLoading={isLoading}
        />
        <AmountCard
          label="Total Aprovado"
          value={data?.approvedAmount ?? 0}
          sub={`${data?.approvedCount ?? 0} prestação(ões) aprovada(s)`}
          icon={<CheckCircle2 className="size-6 text-green-600" />}
          iconColor="bg-green-500/10"
          isLoading={isLoading}
        />
        <AmountCard
          label="Em Andamento"
          value={data?.pendingAmount ?? 0}
          sub={`${(data?.submittedCount ?? 0) + (data?.underReviewCount ?? 0)} aguardando análise`}
          icon={<TrendingUp className="size-6 text-amber-600" />}
          iconColor="bg-amber-500/10"
          isLoading={isLoading}
        />
      </div>

      {/* ── Chart + Recent ── */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <FinancialTrendsCard data={monthly} isLoading={isLoading} />
        <RecentEntriesCard entries={recent} isLoading={isLoading} />
      </div>
    </div>
  )
}
