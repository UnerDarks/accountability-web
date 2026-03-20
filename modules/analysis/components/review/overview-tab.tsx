"use client"

import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"
import type { AccountabilityReportDetailsModel } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import type { ReviewModel } from "@/modules/analysis/model/ReviewModel"
import type { RiskScoreModel, ScoreComponent } from "@/modules/analysis/model/RiskScoreModel"
import {
  AlertTriangle, Calendar, CheckCircle2, FileText,
  Flag, History, Scale, ShieldAlert, XCircle,
} from "lucide-react"
import { useMemo } from "react"

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(v: number | null | undefined) {
  if (v == null) return "—"
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

function fmtTs(ts: number | null | undefined) {
  if (!ts) return "—"
  return new Date(ts).toLocaleDateString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  })
}

const TYPE_LABEL: Record<string, string> = {
  NOTA_FISCAL:    "Nota Fiscal",
  RECEIPT:        "Recibo",
  BANK_STATEMENT: "Extrato Bancário",
}

const REVIEW_STATUS_CFG: Record<string, { label: string; className: string }> = {
  IN_PROGRESS: { label: "Em andamento", className: "border-violet-200 bg-violet-50 text-violet-700" },
  COMPLETED:   { label: "Concluída",    className: "border-green-200 bg-green-50 text-green-700"   },
  RETURNED:    { label: "Devolvida",    className: "border-amber-200 bg-amber-50 text-amber-700"   },
  REJECTED:    { label: "Rejeitada",    className: "border-red-200 bg-red-50 text-red-600"         },
}

// ── Risk level helpers ────────────────────────────────────────────────────────

function getRiskCfg(score: number) {
  if (score >= 85) return {
    label: "Baixo Risco",    textCls: "text-green-600",  ring: "ring-green-200",
    badgeCls: "border-green-200 bg-green-50 text-green-700",
  }
  if (score >= 65) return {
    label: "Risco Moderado", textCls: "text-amber-600",  ring: "ring-amber-200",
    badgeCls: "border-amber-200 bg-amber-50 text-amber-700",
  }
  if (score >= 45) return {
    label: "Risco Elevado",  textCls: "text-orange-600", ring: "ring-orange-200",
    badgeCls: "border-orange-200 bg-orange-50 text-orange-700",
  }
  return {
    label: "Alto Risco",     textCls: "text-red-600",    ring: "ring-red-200",
    badgeCls: "border-red-200 bg-red-50 text-red-600",
  }
}

// ── ScoreBar ──────────────────────────────────────────────────────────────────

function ScoreBar({ component }: { component: ScoreComponent }) {
  const pct = component.maxScore > 0
    ? Math.round((component.score / component.maxScore) * 100)
    : 0
  const barColor =
    pct >= 80 ? "bg-green-500" :
    pct >= 50 ? "bg-amber-500" :
    pct >= 25 ? "bg-orange-500" :
               "bg-red-500"
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-foreground">{component.label}</span>
        <span className="tabular-nums text-muted-foreground">{component.score}/{component.maxScore} pts</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all duration-700", barColor)} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-[10px] text-muted-foreground leading-tight">{component.detail}</p>
    </div>
  )
}

// ── MetricCard ────────────────────────────────────────────────────────────────

function MetricCard({
  icon, label, value, sub, bg,
}: {
  icon: React.ReactNode
  label: string
  value: string | number | null
  sub?: string
  bg?: string
}) {
  return (
    <div className={cn("rounded-xl border p-4", bg ?? "border-border bg-card")}>
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
      </div>
      {value === null
        ? <Skeleton className="h-7 w-16" />
        : <p className="text-2xl font-bold text-foreground">{value}</p>
      }
      {sub && <p className="mt-0.5 text-[10px] text-muted-foreground">{sub}</p>}
    </div>
  )
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface OverviewTabProps {
  documents: DocumentReviewModel[]
  reportLines: AccountabilityReportDetailsModel[] | undefined
  reviewHistory: ReviewModel[]
  riskScore: RiskScoreModel | undefined
  loadingRiskScore: boolean
  stats: {
    total: number
    nfs: number
    matched: number
    unmatched: number
    flagged: number
    failed: number
    totalFlags: number
  }
  viewedCount: number
  loadingDocs: boolean
  loadingReport: boolean
  onNavigate: (tab: string) => void
}

// ── Component ─────────────────────────────────────────────────────────────────

export function OverviewTab({
  documents,
  reportLines,
  reviewHistory,
  riskScore,
  loadingRiskScore,
  stats,
  viewedCount,
  loadingDocs,
  loadingReport,
  onNavigate,
}: OverviewTabProps) {
  const reportTotal = useMemo(
    () => (reportLines ?? []).reduce((s, r) => s + (r.netEmissionValue ?? 0), 0),
    [reportLines],
  )
  const ocrTotal = useMemo(
    () => documents.reduce((s, d) => s + (d.ocr?.netAmount ?? 0), 0),
    [documents],
  )
  const diff = reportTotal > 0 || ocrTotal > 0 ? ocrTotal - reportTotal : null

  const ocrCoverage = documents.length > 0
    ? Math.round((documents.filter(d => d.ocr !== null).length / documents.length) * 100)
    : 100

  // Usa score do backend quando disponível
  const score = riskScore?.score ?? null
  const risk  = getRiskCfg(score ?? 0)

  const byType = useMemo(() => {
    const map: Record<string, number> = {}
    for (const d of documents) map[d.documentType] = (map[d.documentType] ?? 0) + 1
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [documents])

  // Clickable risk signals
  const risks: { level: "error" | "warn" | "ok"; msg: string; tab?: string }[] = useMemo(() => {
    const list: { level: "error" | "warn" | "ok"; msg: string; tab?: string }[] = []
    if (stats.failed > 0)
      list.push({ level: "error", msg: `${stats.failed} documento${stats.failed > 1 ? "s" : ""} com falha no processamento OCR`, tab: "documents" })
    if (stats.totalFlags > 0)
      list.push({ level: "error", msg: `${stats.totalFlags} flag${stats.totalFlags > 1 ? "s" : ""} abertas pendentes de resolução`, tab: "flags" })
    if (stats.unmatched > 0)
      list.push({ level: "warn", msg: `${stats.unmatched} NF${stats.unmatched > 1 ? "s" : ""} sem correspondência no relatório`, tab: "reconciliation" })
    if (diff !== null && Math.abs(diff) > 0.01)
      list.push({ level: "warn", msg: `Divergência financeira de ${fmt(Math.abs(diff))} entre relatório e OCR`, tab: "reconciliation" })
    if (list.length === 0)
      list.push({ level: "ok", msg: "Nenhum sinal de risco identificado" })
    return list
  }, [stats, diff])

  const reviewedPct = stats.total > 0 ? Math.round((viewedCount / stats.total) * 100) : 0

  return (
    <div className="space-y-5">

      {/* ── Risk score + metrics row ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">

        {/* Risk score gauge */}
        <div className={cn(
          "col-span-2 sm:col-span-1 flex flex-col items-center justify-center rounded-xl border p-4 gap-2",
          "ring-4", risk.ring, "border-transparent",
        )}>
          {loadingRiskScore
            ? <Skeleton className="h-16 w-16 rounded-full" />
            : score === null ? (
              <p className="text-xs text-muted-foreground">Calculando…</p>
            ) : (
              <>
                <div className="relative flex h-16 w-16 items-center justify-center">
                  <svg className="absolute inset-0" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-muted/20" />
                    <circle
                      cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4"
                      strokeDasharray={`${(score / 100) * 175.9} 175.9`}
                      strokeLinecap="round"
                      transform="rotate(-90 32 32)"
                      className={risk.textCls}
                    />
                  </svg>
                  <span className={cn("text-xl font-bold", risk.textCls)}>{score}</span>
                </div>
                <div className="text-center">
                  <p className={cn("text-[11px] font-bold", risk.textCls)}>{risk.label}</p>
                  <p className="text-[10px] text-muted-foreground">Score de risco</p>
                  <Badge variant="outline" className={cn("mt-1 h-4 text-[9px]", risk.badgeCls)}>Backend ✓</Badge>
                </div>
              </>
            )
          }
        </div>

        <MetricCard
          icon={<FileText size={14} className="text-blue-500" />}
          label="Total de Documentos"
          value={loadingDocs ? null : stats.total}
          sub={viewedCount > 0 ? `${viewedCount} verificados (${reviewedPct}%)` : "Nenhum verificado"}
          bg="border-blue-100 bg-blue-50/60"
        />
        <MetricCard
          icon={<CheckCircle2 size={14} className={stats.unmatched > 0 ? "text-amber-500" : "text-green-500"} />}
          label="NFs Conferidas"
          value={loadingDocs ? null : `${stats.matched}/${stats.nfs}`}
          sub={`${stats.nfs > 0 ? Math.round((stats.matched / Math.max(stats.nfs, 1)) * 100) : 0}% de cobertura`}
          bg={stats.unmatched > 0 ? "border-amber-100 bg-amber-50/60" : "border-green-100 bg-green-50/60"}
        />
        <MetricCard
          icon={<Flag size={14} className={stats.totalFlags > 0 ? "text-red-500" : "text-muted-foreground"} />}
          label="Flags Abertas"
          value={loadingDocs ? null : stats.totalFlags}
          sub={stats.flagged > 0 ? `em ${stats.flagged} doc${stats.flagged > 1 ? "s" : ""}` : "Nenhuma pendência"}
          bg={stats.totalFlags > 0 ? "border-red-100 bg-red-50/60" : "border-border bg-card"}
        />
        <MetricCard
          icon={<XCircle size={14} className={stats.failed > 0 ? "text-orange-500" : "text-green-500"} />}
          label="Cobertura OCR"
          value={loadingDocs ? null : `${ocrCoverage}%`}
          sub={stats.failed > 0 ? `${stats.failed} com falha` : "Todos processados"}
          bg={stats.failed > 0 ? "border-orange-100 bg-orange-50/60" : "border-green-100 bg-green-50/60"}
        />
      </div>

      {/* ── Score Breakdown (backend) ── */}
      {riskScore && (
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-4 flex items-center gap-2">
            <ShieldAlert size={13} className="text-muted-foreground" />
            <span className="text-xs font-semibold text-foreground">Breakdown do Score de Risco</span>
            <Badge variant="outline" className={cn("ml-auto h-5 text-[10px] font-bold", risk.badgeCls)}>
              {score}/100 pts
            </Badge>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <ScoreBar component={riskScore.breakdown.ocrCoverage} />
            <ScoreBar component={riskScore.breakdown.flagSeverity} />
            <ScoreBar component={riskScore.breakdown.financialDivergence} />
            <ScoreBar component={riskScore.breakdown.documentCoverage} />
            <ScoreBar component={riskScore.breakdown.nfReceiptMatch} />
          </div>
        </div>
      )}
      {loadingRiskScore && !riskScore && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <Skeleton className="h-4 w-40" />
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
        </div>
      )}

      {/* ── Review progress bar ── */}
      {stats.total > 0 && (
        <div className="rounded-xl border border-border bg-card px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-foreground flex items-center gap-1.5">
              <CheckCircle2 size={12} className="text-green-500" />
              Progresso da Revisão
            </span>
            <span className="text-muted-foreground">
              {viewedCount}/{stats.total} documentos verificados
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${reviewedPct}%` }}
            />
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">
            {reviewedPct === 100
              ? "Todos os documentos foram verificados ✓"
              : `${stats.total - viewedCount} documento${stats.total - viewedCount > 1 ? "s" : ""} aguardando verificação`}
          </p>
        </div>
      )}

      {/* ── Financial summary ── */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-4 flex items-center gap-2">
          <Scale size={13} className="text-muted-foreground" />
          <span className="text-xs font-semibold text-foreground">Resumo Financeiro</span>
        </div>
        <div className="grid grid-cols-3 divide-x divide-border">
          <div className="pr-5">
            <p className="text-[11px] text-muted-foreground mb-1">Valor Declarado</p>
            {loadingReport ? <Skeleton className="h-6 w-28 mb-1" /> : (
              <p className="text-xl font-bold text-foreground">{fmt(reportTotal || null)}</p>
            )}
            <p className="text-[10px] text-muted-foreground">{reportLines?.length ?? 0} linhas no relatório</p>
          </div>
          <div className="px-5">
            <p className="text-[11px] text-muted-foreground mb-1">Total Extraído (OCR)</p>
            {loadingDocs ? <Skeleton className="h-6 w-28 mb-1" /> : (
              <p className="text-xl font-bold text-foreground">{fmt(ocrTotal || null)}</p>
            )}
            <p className="text-[10px] text-muted-foreground">
              {documents.filter(d => d.ocr?.netAmount).length} docs com valor
            </p>
          </div>
          <div className="pl-5">
            <p className="text-[11px] text-muted-foreground mb-1">Diferença</p>
            {loadingDocs || loadingReport ? <Skeleton className="h-6 w-28 mb-1" /> : (
              <p className={cn(
                "text-xl font-bold",
                diff === null         ? "text-muted-foreground" :
                Math.abs(diff) < 0.01 ? "text-green-600" :
                diff > 0              ? "text-blue-600" : "text-red-600",
              )}>
                {diff === null ? "—" : `${diff >= 0 ? "+" : ""}${fmt(diff)}`}
              </p>
            )}
            <p className="text-[10px] text-muted-foreground">
              {diff === null          ? "Dados insuficientes" :
               Math.abs(diff) < 0.01 ? "Valores conferem ✓" :
               diff > 0              ? "OCR superior ao relatório" : "OCR inferior ao relatório"}
            </p>
          </div>
        </div>
      </div>

      {/* ── Risk signals + Doc breakdown ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* Risk signals — clickable */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert size={13} className="text-muted-foreground" />
            <span className="text-xs font-semibold text-foreground">Sinais de Risco</span>
          </div>
          <div className="space-y-2">
            {risks.map((r, i) => (
              <div
                key={i}
                onClick={() => r.tab && onNavigate(r.tab)}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs",
                  r.level === "error" ? "border-red-200 bg-red-50 text-red-700" :
                  r.level === "warn"  ? "border-amber-200 bg-amber-50 text-amber-700" :
                                        "border-green-200 bg-green-50 text-green-700",
                  r.tab ? "cursor-pointer hover:opacity-80 transition-opacity" : "",
                )}
              >
                {r.level === "error" ? <XCircle size={13} className="mt-0.5 shrink-0" /> :
                 r.level === "warn"  ? <AlertTriangle size={13} className="mt-0.5 shrink-0" /> :
                                       <CheckCircle2 size={13} className="mt-0.5 shrink-0" />}
                <span className="flex-1">{r.msg}</span>
                {r.tab && <span className="shrink-0 text-[10px] opacity-60">Ver →</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Document type breakdown */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <FileText size={13} className="text-muted-foreground" />
            <span className="text-xs font-semibold text-foreground">Composição por Tipo</span>
          </div>
          {loadingDocs ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : byType.length === 0 ? (
            <p className="text-xs text-muted-foreground">Nenhum documento</p>
          ) : (
            <div className="space-y-3">
              {byType.map(([type, count]) => {
                const pct = Math.round((count / Math.max(stats.total, 1)) * 100)
                return (
                  <div key={type}>
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-foreground">{TYPE_LABEL[type] ?? type.replace("_", " ")}</span>
                      <span className="text-muted-foreground">{count} · {pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary/50 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Review cycles mini ── */}
      {reviewHistory.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <History size={13} className="text-muted-foreground" />
            <span className="text-xs font-semibold text-foreground">Ciclos de Revisão</span>
            <Badge variant="outline" className="h-4 text-[10px]">{reviewHistory.length}</Badge>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {reviewHistory.map((r, i) => {
              const cfg = REVIEW_STATUS_CFG[r.status] ?? { label: r.status, className: "" }
              return (
                <div key={r.id} className="min-w-[160px] shrink-0 rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-[11px]">
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="font-bold text-muted-foreground">#{i + 1}</span>
                    <Badge variant="outline" className={cn("h-4 text-[9px]", cfg.className)}>{cfg.label}</Badge>
                    {!r.finishedAt && (
                      <span className="animate-pulse rounded-full bg-violet-100 px-1.5 py-0.5 text-[9px] font-semibold text-violet-600">Ativo</span>
                    )}
                  </div>
                  <p className="text-muted-foreground flex items-center gap-1">
                    <Calendar size={9} /> {fmtTs(r.startedAt ?? r.createdAt)}
                  </p>
                  {r.finishedAt && <p className="text-muted-foreground">→ {fmtTs(r.finishedAt)}</p>}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
