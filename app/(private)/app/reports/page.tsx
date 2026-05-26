"use client"

import { useMemo, useState } from "react"
import { useAccountabilitiesQuery } from "@/modules/accountability/hooks/queries/use-accountabilities-query"
import { AccountabilityModel, AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid,
  Cell, Legend, Pie, PieChart, ResponsiveContainer, XAxis, YAxis,
} from "recharts"
import {
  TrendingUp, TrendingDown, FileText, CheckCircle2, XCircle,
  Clock, DollarSign, Download, Search, Filter, ChevronLeft,
  ChevronRight, AlertTriangle, BarChart3, ArrowUpRight, Users, Printer,
} from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"
import {
  Period, PERIOD_LABELS, filterByPeriod, calcKPIs,
  buildMonthlyData, buildStatusData, buildTypeData,
  buildUserData, buildPriorityData, exportCSV, STATUS_META,
  getPreviousPeriodItems, calcTrend,
} from "@/modules/reports/utils/aggregations"
import { formatCurrency } from "@/utils/format-currency"
import { compactCurrency } from "@/utils/compact-currency"
import { compactNumber } from "@/utils/compact-number"
import { formatDate } from "@/utils/format-date"


const STATUS_COLORS_TABLE: Record<AccountabilityStatus, string> = {
  APPROVED:             "bg-green-100  text-green-700  border-green-200",
  REJECTED:             "bg-red-100    text-red-700    border-red-200",
  SUBMITTED:            "bg-blue-100   text-blue-700   border-blue-200",
  UNDER_REVIEW:         "bg-yellow-100 text-yellow-700 border-yellow-200",
  DRAFT:                "bg-gray-100   text-gray-600   border-gray-200",
  ADJUSTMENT_REQUESTED: "bg-orange-100 text-orange-700 border-orange-200",
  READY_FOR_APPROVAL:   "bg-purple-100 text-purple-700 border-purple-200",
  RESUBMITTED:          "bg-cyan-100   text-cyan-700   border-cyan-200",
  CANCELLED:            "bg-gray-100   text-gray-400   border-gray-200",
}

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "text-slate-500", MEDIUM: "text-blue-500",
  HIGH: "text-amber-500", URGENT: "text-red-500",
}
const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta", URGENT: "Urgente",
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

function KpiCard({
  label, value, sub, icon: Icon, trend, color = "default", loading,
}: {
  label: string
  value: string | number
  sub?: string
  icon: React.ElementType
  trend?: { value: number; label: string }
  color?: "default" | "green" | "red" | "blue" | "amber"
  loading?: boolean
}) {
  const iconColors = {
    default: "bg-muted text-muted-foreground",
    green:   "bg-green-100  text-green-600",
    red:     "bg-red-100    text-red-600",
    blue:    "bg-blue-100   text-blue-600",
    amber:   "bg-amber-100  text-amber-600",
  }
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
            {loading ? (
              <Skeleton className="h-8 w-28 mt-1.5" />
            ) : (
              <p className="text-2xl font-bold mt-1 tabular-nums truncate">{value}</p>
            )}
            {sub && !loading && (
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            )}
            {trend && !loading && (
              <div className={cn(
                "flex items-center gap-1 text-xs mt-1.5 font-medium",
                trend.value >= 0 ? "text-green-600" : "text-red-600"
              )}>
                {trend.value >= 0
                  ? <TrendingUp className="size-3" />
                  : <TrendingDown className="size-3" />}
                {Math.abs(trend.value).toFixed(1)}% {trend.label}
              </div>
            )}
          </div>
          <div className={cn("p-2.5 rounded-lg shrink-0", iconColors[color])}>
            <Icon className="size-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10

export default function ReportsPage() {
  const { data: raw = [], isLoading } = useAccountabilitiesQuery()

  // ── Filters ──
  const [period,     setPeriod]     = useState<Period>("6m")
  const [yearFilter, setYearFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [statusFilter, setStatus]   = useState<string>("all")
  const [userFilter,   setUser]     = useState<string>("all")
  const [search,       setSearch]   = useState("")
  const [page,         setPage]     = useState(1)
  const [sortBy,       setSortBy]   = useState<keyof AccountabilityModel>("startDate")
  const [sortDir,      setSortDir]  = useState<"asc" | "desc">("desc")

  // ── Data processing ──
  const periodFiltered = useMemo(() => filterByPeriod(raw, period), [raw, period])

  const filtered = useMemo(() => {
    let items = periodFiltered
    if (yearFilter !== "all") items = items.filter((a) => {
      const d = new Date(a.startDate || a.createdAt)
      return d.getFullYear().toString() === yearFilter
    })
    if (typeFilter !== "all") items = items.filter((a) => a.type === typeFilter)
    if (statusFilter !== "all") items = items.filter((a) => a.status === statusFilter)
    if (userFilter !== "all") items = items.filter((a) => a.username === userFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      items = items.filter((a) =>
        a.code?.toLowerCase().includes(q) ||
        a.title?.toLowerCase().includes(q) ||
        a.username?.toLowerCase().includes(q)
      )
    }
    return [...items].sort((a, b) => {
      const av = a[sortBy] ?? 0
      const bv = b[sortBy] ?? 0
      return sortDir === "asc"
        ? (av < bv ? -1 : av > bv ? 1 : 0)
        : (av > bv ? -1 : av < bv ? 1 : 0)
    })
  }, [periodFiltered, yearFilter, typeFilter, statusFilter, userFilter, search, sortBy, sortDir])

  const kpis         = useMemo(() => calcKPIs(filtered), [filtered])
  const monthlyData  = useMemo(() => buildMonthlyData(periodFiltered, period), [periodFiltered, period])
  const statusData   = useMemo(() => buildStatusData(filtered), [filtered])
  const typeData     = useMemo(() => buildTypeData(filtered), [filtered])
  const userData     = useMemo(() => buildUserData(filtered), [filtered])
  const priorityData = useMemo(() => buildPriorityData(filtered), [filtered])

  // ── Previous period (for trend comparison) ──
  const prevFiltered = useMemo(() => getPreviousPeriodItems(raw, period), [raw, period])
  const prevKpis     = useMemo(() => calcKPIs(prevFiltered), [prevFiltered])

  const uniqueUsers  = useMemo(() => [...new Set(raw.map((a) => a.username))].sort(), [raw])
  const uniqueYears  = useMemo(() => {
    const years = raw.map((a) => new Date(a.startDate || a.createdAt).getFullYear())
    return [...new Set(years)].sort((a, b) => b - a)
  }, [raw])

  // ── Pagination ──
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function toggleSort(col: keyof AccountabilityModel) {
    if (sortBy === col) setSortDir((d) => d === "asc" ? "desc" : "asc")
    else { setSortBy(col); setSortDir("desc") }
  }

  function resetFilters() {
    setYearFilter("all"); setTypeFilter("all"); setStatus("all"); setUser("all")
    setSearch(""); setPage(1)
  }

  const hasFilters = yearFilter !== "all" || typeFilter !== "all" || statusFilter !== "all" || userFilter !== "all" || !!search

  // ── Chart configs ──
  const areaConfig = {
    value:    { label: "Valor enviado", color: "var(--chart-1)" },
    approved: { label: "Valor aprovado", color: "var(--chart-2)" },
  } satisfies ChartConfig

  const barConfig = {
    value: { label: "Valor", color: "var(--chart-1)" },
    count: { label: "Qtd",   color: "var(--chart-2)" },
  } satisfies ChartConfig

  const userConfig = {
    value: { label: "Valor total", color: "var(--chart-3)" },
  } satisfies ChartConfig

  return (
    <div className="flex flex-col gap-6 p-6">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Análise completa das prestações de contas — valores, status, tendências e responsáveis.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => window.print()}
          >
            <Printer className="size-4" />
            Imprimir
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            disabled={filtered.length === 0}
            onClick={() => exportCSV(filtered)}
          >
            <Download className="size-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* ── Filters ── */}
      <Card className="border-border/60">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <Filter className="size-4 text-muted-foreground shrink-0" />

            {/* Period */}
            <Select value={period} onValueChange={(v) => { setPeriod(v as Period); setPage(1) }}>
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(PERIOD_LABELS) as [Period, string][]).map(([v, l]) => (
                  <SelectItem key={v} value={v} className="text-xs">{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Year */}
            {uniqueYears.length > 1 && (
              <Select value={yearFilter} onValueChange={(v) => { if (v !== null) { setYearFilter(v); setPage(1) } }}>
                <SelectTrigger className="w-28 h-8 text-xs">
                  <SelectValue placeholder="Ano" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs">Todos os anos</SelectItem>
                  {uniqueYears.map((y) => (
                    <SelectItem key={y} value={y.toString()} className="text-xs">{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Type */}
            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v || ""); setPage(1) }}>
              <SelectTrigger className="w-40 h-8 text-xs">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">Todos os tipos</SelectItem>
                {["MONTHLY","QUARTERLY","ANNUAL","EXTRAORDINARY"].map((t) => (
                  <SelectItem key={t} value={t} className="text-xs">
                    {{ MONTHLY:"Mensal",QUARTERLY:"Trimestral",ANNUAL:"Anual",EXTRAORDINARY:"Extraordinário" }[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status */}
            <Select value={statusFilter} onValueChange={(v) => { setStatus(v || ""); setPage(1) }}>
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">Todos os status</SelectItem>
                {Object.entries(STATUS_META).map(([k, { label }]) => (
                  <SelectItem key={k} value={k} className="text-xs">{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* User */}
            <Select value={userFilter} onValueChange={(v) => { setUser(v || ""); setPage(1) }}>
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue placeholder="Responsável" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">Todos os responsáveis</SelectItem>
                {uniqueUsers.map((u) => (
                  <SelectItem key={u} value={u} className="text-xs">{u}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-2.5 top-1.5 size-3.5 text-muted-foreground" />
              <Input
                className="pl-7 h-8 text-xs"
                placeholder="Buscar código, título..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              />
            </div>

            {hasFilters && (
              <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground" onClick={resetFilters}>
                Limpar filtros
              </Button>
            )}

            <span className="ml-auto text-xs text-muted-foreground shrink-0">
              {isLoading ? "..." : `${filtered.length} prestações`}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* ── KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard label="Total"       value={kpis.total}
          trend={period !== "all" ? { value: calcTrend(kpis.total, prevKpis.total) ?? 0, label: "vs período ant." } : undefined}
          icon={FileText} loading={isLoading} />
        <KpiCard label="Valor total" value={isLoading ? "—" : compactCurrency(kpis.totalValue)}
          trend={period !== "all" ? { value: calcTrend(kpis.totalValue, prevKpis.totalValue) ?? 0, label: "vs período ant." } : undefined}
          icon={DollarSign} color="blue" loading={isLoading} />
        <KpiCard label="Aprovadas"   value={kpis.approved} sub={`${kpis.approvalRate.toFixed(0)}% de aprovação`}
          trend={period !== "all" ? { value: calcTrend(kpis.approved, prevKpis.approved) ?? 0, label: "vs período ant." } : undefined}
          icon={CheckCircle2} color="green" loading={isLoading} />
        <KpiCard label="Pendentes"   value={kpis.pending}
          icon={Clock} color="amber" loading={isLoading} />
        <KpiCard label="Rejeitadas"  value={kpis.rejected}
          trend={period !== "all" ? { value: calcTrend(kpis.rejected, prevKpis.rejected) ?? 0, label: "vs período ant." } : undefined}
          icon={XCircle} color="red" loading={isLoading} />
        <KpiCard label="Valor médio" value={isLoading ? "—" : compactCurrency(kpis.avgValue)}
          trend={period !== "all" ? { value: calcTrend(kpis.avgValue, prevKpis.avgValue) ?? 0, label: "vs período ant." } : undefined}
          icon={BarChart3} loading={isLoading} />
      </div>

      {/* ── Charts row 1: Area + Status donut ── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Area chart — evolução mensal */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Evolução mensal</CardTitle>
            <CardDescription className="text-xs">
              Valor total enviado vs aprovado por mês
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : monthlyData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                Sem dados no período
              </div>
            ) : (
              <ChartContainer config={areaConfig} className="h-64 w-full">
                <AreaChart data={monthlyData} margin={{ left: 0, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="gValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="var(--chart-1)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="gApproved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="var(--chart-2)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="4 4" strokeOpacity={0.4} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(v) => compactCurrency(v)} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={64} />
                  <ChartTooltip
                    content={<ChartTooltipContent
                      formatter={(v) => compactCurrency(v as number)}
                    />}
                  />
                  <Area dataKey="value"    type="monotone" stroke="var(--chart-1)" fill="url(#gValue)"    strokeWidth={2} />
                  <Area dataKey="approved" type="monotone" stroke="var(--chart-2)" fill="url(#gApproved)" strokeWidth={2} />
                </AreaChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Status donut */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Por status</CardTitle>
            <CardDescription className="text-xs">Distribuição atual</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : statusData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">Sem dados</div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData} dataKey="count" nameKey="label"
                        cx="50%" cy="50%" innerRadius={48} outerRadius={72}
                        paddingAngle={2}
                      >
                        {statusData.map((entry) => (
                          <Cell key={entry.status} fill={entry.color} />
                        ))}
                      </Pie>
                      <Legend
                        iconType="circle" iconSize={8}
                        formatter={(value) => <span className="text-[11px]">{value}</span>}
                        wrapperStyle={{ display: "none" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5">
                  {statusData.slice(0, 5).map((s) => (
                    <div key={s.status} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full shrink-0" style={{ background: s.color }} />
                        <span className="text-muted-foreground">{s.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${(s.count / (filtered.length || 1)) * 100}%`, background: s.color }}
                          />
                        </div>
                        <span className="font-medium w-4 text-right">{s.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Charts row 2: Type bars + Users ── */}
      <div className="grid lg:grid-cols-2 gap-4">

        {/* By type */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Por tipo</CardTitle>
            <CardDescription className="text-xs">Valor total e quantidade por tipo de prestação</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-52 w-full" />
            ) : typeData.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">Sem dados</div>
            ) : (
              <ChartContainer config={barConfig} className="h-52 w-full">
                <BarChart data={typeData} margin={{ left: 0, right: 8, top: 4 }}>
                  <CartesianGrid vertical={false} strokeDasharray="4 4" strokeOpacity={0.4} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(v) => compactNumber(v)} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={60} />
                  <ChartTooltip
                    content={<ChartTooltipContent
                      formatter={(v, name) =>
                        name === "Valor" ? compactCurrency(v as number) : `${v} prestações`
                      }
                    />}
                  />
                  <Bar dataKey="value" name="Valor" fill="var(--chart-1)" radius={[4,4,0,0]} maxBarSize={52} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Top users */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="size-4" /> Top responsáveis
            </CardTitle>
            <CardDescription className="text-xs">Maiores volumes por usuário</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-52 w-full" />
            ) : userData.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">Sem dados</div>
            ) : (
              <div className="space-y-2.5">
                {userData.slice(0, 6).map((u, i) => (
                  <div key={u.username} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-4 shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-medium truncate">{u.username}</span>
                        <span className="text-xs text-muted-foreground ml-2 shrink-0">{compactCurrency(u.value)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary/70"
                            style={{ width: `${(u.value / (userData[0]?.value || 1)) * 100}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {u.count} prest. · {u.approvalRate.toFixed(0)}% aprv.
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Priority + Monthly summary side by side ── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Priority distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="size-4" /> Prioridades
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-40 w-full" /> : (
              <div className="space-y-3">
                {priorityData.map((p) => (
                  <div key={p.priority} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={cn("font-medium", PRIORITY_COLORS[p.priority])}>{p.label}</span>
                      <span className="text-muted-foreground">{p.count} ({p.pct.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${p.pct}%`, backgroundColor: p.color }}
                      />
                    </div>
                  </div>
                ))}
                {priorityData.length === 0 && (
                  <div className="text-sm text-muted-foreground text-center py-4">Sem dados</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly summary table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Resumo mensal</CardTitle>
            <CardDescription className="text-xs">Valores e taxas por mês</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b">
                    <th className="text-left px-4 py-2 text-muted-foreground font-medium">Mês</th>
                    <th className="text-right px-4 py-2 text-muted-foreground font-medium">Prestações</th>
                    <th className="text-right px-4 py-2 text-muted-foreground font-medium">Valor enviado</th>
                    <th className="text-right px-4 py-2 text-muted-foreground font-medium">Valor aprovado</th>
                    <th className="text-right px-4 py-2 text-muted-foreground font-medium">Taxa</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i} className="border-b">
                          <td colSpan={5} className="px-4 py-2"><Skeleton className="h-4 w-full" /></td>
                        </tr>
                      ))
                    : monthlyData.length === 0
                    ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">Sem dados</td>
                        </tr>
                      )
                    : [...monthlyData].reverse().slice(0, 8).map((m) => {
                        const rate = m.value > 0 ? (m.approved / m.value) * 100 : 0
                        return (
                          <tr key={m.month} className="border-b hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-2 font-medium capitalize">{m.month}</td>
                            <td className="px-4 py-2 text-right text-muted-foreground">{m.count}</td>
                            <td className="px-4 py-2 text-right tabular-nums">{compactCurrency(m.value)}</td>
                            <td className="px-4 py-2 text-right tabular-nums text-green-600">{compactCurrency(m.approved)}</td>
                            <td className="px-4 py-2 text-right">
                              <span className={cn(
                                "font-medium",
                                rate >= 80 ? "text-green-600" : rate >= 50 ? "text-amber-600" : "text-red-600"
                              )}>
                                {rate.toFixed(0)}%
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Detailed table ── */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Prestações detalhadas</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                {filtered.length} registros · página {page} de {totalPages}
              </CardDescription>
            </div>
            {filtered.length > 0 && (
              <Button variant="outline" size="sm" className="gap-1.5 text-xs h-7" onClick={() => exportCSV(filtered)}>
                <Download className="size-3" /> CSV
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {[
                    { key: "code",        label: "Código" },
                    { key: "title",       label: "Título" },
                    { key: "username",    label: "Responsável" },
                    { key: "type",        label: "Tipo" },
                    { key: "priority",    label: "Prioridade" },
                    { key: "status",      label: "Status" },
                    { key: "totalAmount", label: "Valor" },
                    { key: "startDate",   label: "Início" },
                  ].map(({ key, label }) => (
                    <TableHead
                      key={key}
                      className="text-xs cursor-pointer select-none hover:text-foreground"
                      onClick={() => toggleSort(key as keyof AccountabilityModel)}
                    >
                      <div className="flex items-center gap-1">
                        {label}
                        {sortBy === key && (
                          <ArrowUpRight className={cn("size-3 transition-transform", sortDir === "desc" && "rotate-180")} />
                        )}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading
                  ? Array.from({ length: PAGE_SIZE }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={8}><Skeleton className="h-4 w-full" /></TableCell>
                      </TableRow>
                    ))
                  : paginated.length === 0
                  ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-10 text-muted-foreground text-sm">
                          Nenhuma prestação encontrada com os filtros selecionados.
                        </TableCell>
                      </TableRow>
                    )
                  : paginated.map((a) => (
                      <TableRow key={a.id} className="hover:bg-muted/30">
                        <TableCell className="font-mono text-xs text-muted-foreground">{a.code}</TableCell>
                        <TableCell className="max-w-48 truncate text-sm font-medium">{a.title}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{a.username}</TableCell>
                        <TableCell className="text-xs">
                          {{ MONTHLY:"Mensal",QUARTERLY:"Trimestral",ANNUAL:"Anual",EXTRAORDINARY:"Extraordinário" }[a.type] ?? a.type}
                        </TableCell>
                        <TableCell>
                          <span className={cn("text-xs font-medium", PRIORITY_COLORS[a.priority])}>
                            {PRIORITY_LABELS[a.priority] ?? a.priority}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn("text-[10px] border px-1.5 py-0 h-5", STATUS_COLORS_TABLE[a.status])}
                          >
                            {STATUS_META[a.status]?.label ?? a.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm font-semibold tabular-nums text-right">
                          {compactCurrency(a.totalAmount ?? 0)}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(a.startDate)}
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <span className="text-xs text-muted-foreground">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline" size="icon" className="size-7"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const p = totalPages <= 5
                    ? i + 1
                    : page <= 3 ? i + 1
                    : page >= totalPages - 2 ? totalPages - 4 + i
                    : page - 2 + i
                  return (
                    <Button
                      key={p} variant={page === p ? "default" : "outline"}
                      size="icon" className="size-7 text-xs"
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </Button>
                  )
                })}
                <Button
                  variant="outline" size="icon" className="size-7"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  )
}
