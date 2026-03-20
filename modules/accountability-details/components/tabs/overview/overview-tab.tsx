"use client"

import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { AccountabilityOverviewModel } from "@/modules/accountability-details/model/AccountabilityOverviewModel"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  FolderOpen,
  HardDrive,
  Loader2,
  Receipt,
  TableProperties,
  UploadCloud,
} from "lucide-react"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

function pct(value: number, total: number): number {
  if (total === 0) return 0
  return Math.round((value / total) * 100)
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: number | string
  sub?: string
  color?: string
}

function StatCard({ icon, label, value, sub, color = "text-foreground" }: StatCardProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={cn("text-muted-foreground", color)}>{icon}</span>
      </div>
      <span className={cn("text-2xl font-bold leading-none", color)}>{value}</span>
      {sub && <span className="text-[11px] text-muted-foreground">{sub}</span>}
    </div>
  )
}

interface ProgressBarProps {
  label: string
  value: number
  total: number
  color?: string
  showFraction?: boolean
}

function ProgressBar({ label, value, total, color = "bg-blue-500", showFraction = true }: ProgressBarProps) {
  const percentage = pct(value, total)
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground">
          {showFraction ? `${value} / ${total}` : `${percentage}%`}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all duration-700 ease-out", color)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Status chip
// ---------------------------------------------------------------------------

interface StatusChipProps {
  label: string
  count: number
  color: string
  icon: React.ReactNode
}

function StatusChip({ label, count, color, icon }: StatusChipProps) {
  return (
    <div className={cn("flex items-center gap-2 rounded-lg border px-3 py-2", color)}>
      <span className="shrink-0">{icon}</span>
      <div className="flex flex-col gap-0">
        <span className="text-[11px] font-medium leading-none">{label}</span>
        <span className="text-base font-bold leading-tight">{count}</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface OverviewTabProps {
  data: AccountabilityOverviewModel | undefined
  isLoading: boolean
  isError: boolean
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function OverviewTab({ data, isLoading, isError }: OverviewTabProps) {

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 p-2 md:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
          <Skeleton key={k} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <AlertTriangle size={32} className="mb-2 text-red-400" />
        <p className="text-sm font-medium text-foreground">Erro ao carregar visão geral</p>
        <p className="text-xs text-muted-foreground">Tente recarregar a página.</p>
      </div>
    )
  }

  const ocrDone       = data.docsOcrCompleted + data.docsValidated
  const ocrPct        = pct(ocrDone, data.totalDocuments)
  const nfMatchPct    = pct(data.notasFiscaisValidadas, data.totalNotasFiscais)

  return (
    <div className="flex flex-col gap-6">

      {/* ── Stat cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          icon={<FileText size={16} />}
          label="Total de documentos"
          value={data.totalDocuments}
        />
        <StatCard
          icon={<Receipt size={16} />}
          label="Notas fiscais"
          value={data.totalNotasFiscais}
          sub={`${data.notasFiscaisValidadas} com vínculo no relatório`}
          color={data.totalNotasFiscais > 0 ? "text-blue-600" : undefined}
        />
        <StatCard
          icon={<FileCheck2 size={16} />}
          label="Comprovantes"
          value={data.totalComprovantes}
          color={data.totalComprovantes > 0 ? "text-indigo-600" : undefined}
        />
        <StatCard
          icon={<TableProperties size={16} />}
          label="Linhas no relatório"
          value={data.totalReportLines}
          color={data.totalReportLines > 0 ? "text-purple-600" : undefined}
        />
        <StatCard
          icon={<FolderOpen size={16} />}
          label="Pastas"
          value={data.totalFolders}
        />
        <StatCard
          icon={<HardDrive size={16} />}
          label="Armazenamento usado"
          value={formatBytes(data.totalSizeBytes)}
        />
        <StatCard
          icon={<CheckCircle2 size={16} />}
          label="Documentos validados"
          value={data.docsValidated}
          color={data.docsValidated > 0 ? "text-green-600" : undefined}
        />
        <StatCard
          icon={<AlertTriangle size={16} />}
          label="Documentos com falha"
          value={data.docsFailed}
          color={data.docsFailed > 0 ? "text-red-500" : undefined}
        />
      </div>

      {/* ── Progress ───────────────────────────────────────────────────── */}
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="mb-4 text-sm font-semibold text-foreground">Progresso de OCR</p>
        <div className="flex flex-col gap-4">
          <ProgressBar
            label="OCR concluído"
            value={ocrDone}
            total={data.totalDocuments}
            color={ocrPct === 100 ? "bg-green-500" : "bg-blue-500"}
          />
          {data.totalNotasFiscais > 0 && (
            <ProgressBar
              label="Notas fiscais vinculadas ao relatório"
              value={data.notasFiscaisValidadas}
              total={data.totalNotasFiscais}
              color={nfMatchPct === 100 ? "bg-green-500" : nfMatchPct >= 50 ? "bg-amber-500" : "bg-red-500"}
            />
          )}
        </div>
      </div>

      {/* ── Status breakdown ───────────────────────────────────────────── */}
      {data.totalDocuments > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="mb-4 text-sm font-semibold text-foreground">Status dos documentos</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            <StatusChip
              label="Aguardando"
              count={data.docsUploaded}
              color="border-border bg-muted/40 text-muted-foreground"
              icon={<UploadCloud size={14} />}
            />
            <StatusChip
              label="Processando"
              count={data.docsProcessing}
              color="border-blue-200 bg-blue-50 text-blue-700"
              icon={<Loader2 size={14} className="animate-spin" />}
            />
            <StatusChip
              label="OCR concluído"
              count={data.docsOcrCompleted}
              color="border-indigo-200 bg-indigo-50 text-indigo-700"
              icon={<Clock size={14} />}
            />
            <StatusChip
              label="Validado"
              count={data.docsValidated}
              color="border-green-200 bg-green-50 text-green-700"
              icon={<CheckCircle2 size={14} />}
            />
            <StatusChip
              label="Falhou"
              count={data.docsFailed}
              color="border-red-200 bg-red-50 text-red-600"
              icon={<AlertTriangle size={14} />}
            />
          </div>
        </div>
      )}

      {/* ── NF matching detail ─────────────────────────────────────────── */}
      {data.totalNotasFiscais > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">Vinculação de Notas Fiscais</p>
            <Badge
              variant="outline"
              className={cn(
                "text-xs font-semibold",
                nfMatchPct === 100
                  ? "border-green-200 bg-green-50 text-green-700"
                  : nfMatchPct >= 50
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-red-200 bg-red-50 text-red-600"
              )}
            >
              {nfMatchPct}% vinculadas
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {data.notasFiscaisValidadas} de {data.totalNotasFiscais} notas encontradas no relatório importado.
          </p>
          {data.totalReportLines === 0 && (
            <p className="mt-2 text-[11px] font-medium text-amber-600">
              ⚠ Nenhum relatório importado. Importe um relatório para habilitar a vinculação automática.
            </p>
          )}
        </div>
      )}

    </div>
  )
}
