import { AccountabilityModel, AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import {
  startOfMonth, endOfMonth, eachMonthOfInterval,
  isWithinInterval, subMonths, subYears, format, parseISO,
} from "date-fns"
import { ptBR } from "date-fns/locale"

export type Period = "1m" | "3m" | "6m" | "1y" | "all"

export const PERIOD_LABELS: Record<Period, string> = {
  "1m":  "Último mês",
  "3m":  "Últimos 3 meses",
  "6m":  "Últimos 6 meses",
  "1y":  "Último ano",
  "all": "Todo o período",
}

export function getPeriodRange(period: Period): { from: Date; to: Date } {
  const now = new Date()
  const to  = endOfMonth(now)
  switch (period) {
    case "1m":  return { from: startOfMonth(subMonths(now, 0)), to }
    case "3m":  return { from: startOfMonth(subMonths(now, 2)), to }
    case "6m":  return { from: startOfMonth(subMonths(now, 5)), to }
    case "1y":  return { from: startOfMonth(subYears(now, 1)),  to }
    case "all": return { from: new Date(0), to }
  }
}

export function filterByPeriod(items: AccountabilityModel[], period: Period): AccountabilityModel[] {
  if (period === "all") return items
  const { from, to } = getPeriodRange(period)
  return items.filter((a) => {
    const d = new Date(a.startDate || a.createdAt)
    return isWithinInterval(d, { start: from, end: to })
  })
}

/** Returns items from the equivalent previous period (for trend comparison). */
export function getPreviousPeriodItems(items: AccountabilityModel[], period: Period): AccountabilityModel[] {
  if (period === "all") return []
  const now = new Date()
  let from: Date, to: Date
  switch (period) {
    case "1m":
      from = startOfMonth(subMonths(now, 1))
      to   = endOfMonth(subMonths(now, 1))
      break
    case "3m":
      from = startOfMonth(subMonths(now, 5))
      to   = endOfMonth(subMonths(now, 3))
      break
    case "6m":
      from = startOfMonth(subMonths(now, 11))
      to   = endOfMonth(subMonths(now, 6))
      break
    case "1y":
      from = startOfMonth(subYears(now, 2))
      to   = endOfMonth(subYears(now, 1))
      break
    default:
      return []
  }
  return items.filter((a) => {
    const d = new Date(a.startDate || a.createdAt)
    return isWithinInterval(d, { start: from, end: to })
  })
}

/**
 * Returns percentage change from previous to current.
 * Returns null when previous is 0 (no meaningful comparison).
 */
export function calcTrend(current: number, previous: number): number | null {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}

// ─── KPIs ─────────────────────────────────────────────────────────────────────

export type KPIs = {
  total:          number
  totalValue:     number
  approved:       number
  rejected:       number
  pending:        number
  approvalRate:   number
  avgValue:       number
  maxValue:       number
  maxValueTitle:  string
}

export function calcKPIs(items: AccountabilityModel[]): KPIs {
  const total        = items.length
  const totalValue   = items.reduce((s, a) => s + (a.totalAmount ?? 0), 0)
  const approved     = items.filter((a) => a.status === "APPROVED").length
  const rejected     = items.filter((a) => ["REJECTED","CANCELLED"].includes(a.status)).length
  const pending      = total - approved - rejected
  const approvalRate = total > 0 ? (approved / total) * 100 : 0
  const avgValue     = total > 0 ? totalValue / total : 0
  const maxItem      = items.reduce((m, a) => (a.totalAmount ?? 0) > (m.totalAmount ?? 0) ? a : m, items[0] ?? { totalAmount: 0, title: "" })
  return {
    total, totalValue, approved, rejected, pending,
    approvalRate, avgValue,
    maxValue: maxItem?.totalAmount ?? 0,
    maxValueTitle: maxItem?.title ?? "—",
  }
}

// ─── Monthly chart data ────────────────────────────────────────────────────────

export type MonthPoint = {
  month:    string  // "Jan/25"
  value:    number  // total value submitted
  approved: number  // total value approved
  count:    number
}

export function buildMonthlyData(items: AccountabilityModel[], period: Period): MonthPoint[] {
  const { from, to } = period === "all"
    ? { from: items.reduce((m, a) => Math.min(m, a.startDate || a.createdAt), Date.now()), to: Date.now() }
    : getPeriodRange(period)

  const months = eachMonthOfInterval({ start: new Date(from as any), end: new Date(to as any) })

  return months.map((monthDate) => {
    const monthStart = startOfMonth(monthDate)
    const monthEnd   = endOfMonth(monthDate)
    const inMonth    = items.filter((a) => {
      const d = new Date(a.startDate || a.createdAt)
      return isWithinInterval(d, { start: monthStart, end: monthEnd })
    })
    return {
      month:    format(monthDate, "MMM/yy", { locale: ptBR }),
      value:    inMonth.reduce((s, a) => s + (a.totalAmount ?? 0), 0),
      approved: inMonth.filter((a) => a.status === "APPROVED").reduce((s, a) => s + (a.totalAmount ?? 0), 0),
      count:    inMonth.length,
    }
  })
}

// ─── Status distribution ──────────────────────────────────────────────────────

export const STATUS_META: Record<AccountabilityStatus, { label: string; color: string }> = {
  APPROVED:             { label: "Aprovado",          color: "#22c55e" },
  REJECTED:             { label: "Rejeitado",          color: "#ef4444" },
  SUBMITTED:            { label: "Enviado",            color: "#3b82f6" },
  UNDER_REVIEW:         { label: "Em análise",         color: "#f59e0b" },
  DRAFT:                { label: "Rascunho",           color: "#94a3b8" },
  ADJUSTMENT_REQUESTED: { label: "Ajuste solicitado",  color: "#f97316" },
  READY_FOR_APPROVAL:   { label: "Pronto p/ aprovação",color: "#8b5cf6" },
  RESUBMITTED:          { label: "Reenviado",          color: "#06b6d4" },
  CANCELLED:            { label: "Cancelado",          color: "#64748b" },
}

export type StatusPoint = { status: AccountabilityStatus; label: string; count: number; color: string }

export function buildStatusData(items: AccountabilityModel[]): StatusPoint[] {
  const map = new Map<AccountabilityStatus, number>()
  items.forEach((a) => map.set(a.status, (map.get(a.status) ?? 0) + 1))
  return Array.from(map.entries())
    .map(([status, count]) => ({
      status, count,
      label: STATUS_META[status]?.label ?? status,
      color: STATUS_META[status]?.color ?? "#94a3b8",
    }))
    .sort((a, b) => b.count - a.count)
}

// ─── By type ─────────────────────────────────────────────────────────────────

const TYPE_LABELS: Record<string, string> = {
  MONTHLY:       "Mensal",
  QUARTERLY:     "Trimestral",
  ANNUAL:        "Anual",
  EXTRAORDINARY: "Extraordinário",
}

export type TypePoint = { type: string; label: string; count: number; value: number }

export function buildTypeData(items: AccountabilityModel[]): TypePoint[] {
  const map = new Map<string, { count: number; value: number }>()
  items.forEach((a) => {
    const cur = map.get(a.type) ?? { count: 0, value: 0 }
    map.set(a.type, { count: cur.count + 1, value: cur.value + (a.totalAmount ?? 0) })
  })
  return Array.from(map.entries()).map(([type, { count, value }]) => ({
    type, count, value, label: TYPE_LABELS[type] ?? type,
  })).sort((a, b) => b.value - a.value)
}

// ─── Top users ────────────────────────────────────────────────────────────────

export type UserPoint = { username: string; count: number; value: number; approvalRate: number }

export function buildUserData(items: AccountabilityModel[], top = 8): UserPoint[] {
  const map = new Map<string, { count: number; value: number; approved: number }>()
  items.forEach((a) => {
    const cur = map.get(a.username) ?? { count: 0, value: 0, approved: 0 }
    map.set(a.username, {
      count:    cur.count + 1,
      value:    cur.value + (a.totalAmount ?? 0),
      approved: cur.approved + (a.status === "APPROVED" ? 1 : 0),
    })
  })
  return Array.from(map.entries())
    .map(([username, { count, value, approved }]) => ({
      username, count, value,
      approvalRate: count > 0 ? (approved / count) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, top)
}

// ─── Priority distribution ────────────────────────────────────────────────────

const PRIORITY_META: Record<string, { label: string; color: string }> = {
  LOW:    { label: "Baixa",    color: "#94a3b8" },
  MEDIUM: { label: "Média",    color: "#3b82f6" },
  HIGH:   { label: "Alta",     color: "#f59e0b" },
  URGENT: { label: "Urgente",  color: "#ef4444" },
}

export type PriorityPoint = { priority: string; label: string; count: number; color: string; pct: number }

export function buildPriorityData(items: AccountabilityModel[]): PriorityPoint[] {
  const map = new Map<string, number>()
  items.forEach((a) => map.set(a.priority, (map.get(a.priority) ?? 0) + 1))
  const total = items.length || 1
  return Array.from(map.entries()).map(([priority, count]) => ({
    priority, count,
    label: PRIORITY_META[priority]?.label ?? priority,
    color: PRIORITY_META[priority]?.color ?? "#94a3b8",
    pct:   (count / total) * 100,
  })).sort((a, b) => b.count - a.count)
}

// ─── CSV export ───────────────────────────────────────────────────────────────

export function exportCSV(items: AccountabilityModel[]) {
  const header = ["Código","Título","Responsável","Tipo","Prioridade","Status","Valor","Início","Fim","Criado em"]
  const rows   = items.map((a) => [
    a.code, a.title, a.username, a.type, a.priority, a.status,
    (a.totalAmount ?? 0).toFixed(2),
    a.startDate ? format(new Date(a.startDate), "dd/MM/yyyy") : "",
    a.endDate   ? format(new Date(a.endDate),   "dd/MM/yyyy") : "",
    a.createdAt ? format(new Date(a.createdAt), "dd/MM/yyyy") : "",
  ])
  const csv  = [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(";")).join("\n")
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement("a")
  a.href = url
  a.download = `relatorio-prestacoes-${format(new Date(), "yyyy-MM-dd")}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
