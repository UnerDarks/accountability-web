"use client"

import { useMemo } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useOverviewQuery } from "../../../hooks/queries/use-overview-query"
import { useReportDetailsQuery } from "../../../hooks/queries/use-report-details-query"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileX2,
  Link2Off,
  Loader2,
  Send,
  ShieldAlert,
  XCircle,
} from "lucide-react"

// ── Types ─────────────────────────────────────────────────────────────────────

type IssueSeverity = "error" | "warn" | "info"

interface Issue {
  severity: IssueSeverity
  icon: React.ReactNode
  label: string
  detail?: string
}

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  accountabilityId: string
  onConfirm: () => void
  isPending?: boolean
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const SEV_STYLES: Record<IssueSeverity, string> = {
  error: "border-red-200 bg-red-50 text-red-700",
  warn:  "border-amber-200 bg-amber-50 text-amber-700",
  info:  "border-blue-200 bg-blue-50 text-blue-700",
}

const SEV_ICON: Record<IssueSeverity, string> = {
  error: "text-red-500",
  warn:  "text-amber-500",
  info:  "text-blue-500",
}

function IssueRow({ issue }: { issue: Issue }) {
  return (
    <div className={cn("flex items-start gap-3 rounded-lg border px-3 py-2.5 text-xs", SEV_STYLES[issue.severity])}>
      <span className={cn("mt-0.5 shrink-0", SEV_ICON[issue.severity])}>{issue.icon}</span>
      <div className="min-w-0">
        <p className="font-medium leading-snug">{issue.label}</p>
        {issue.detail && <p className="mt-0.5 opacity-75 leading-relaxed">{issue.detail}</p>}
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export function SubmitConfirmDialog({ open, onOpenChange, accountabilityId, onConfirm, isPending }: Props) {
  const { data: overview, isLoading: loadingOverview }   = useOverviewQuery(accountabilityId)
  const { data: reportDetails, isLoading: loadingReport } = useReportDetailsQuery(accountabilityId)

  const isLoading = loadingOverview || loadingReport

  // ── Pre-flight checks ──────────────────────────────────────────────────────
  const issues = useMemo<Issue[]>(() => {
    const list: Issue[] = []
    if (!overview && !reportDetails) return list

    // ① Sem documentos — bloqueante
    if (overview?.totalDocuments === 0) {
      list.push({
        severity: "error",
        icon: <FileX2 size={13} />,
        label: "Nenhum documento foi enviado",
        detail: "Adicione pelo menos um documento antes de enviar para análise.",
      })
    }

    // ② Falhas de OCR
    if (overview && overview.docsFailed > 0) {
      list.push({
        severity: "warn",
        icon: <XCircle size={13} />,
        label: `${overview.docsFailed} documento${overview.docsFailed > 1 ? "s" : ""} com falha no OCR`,
        detail: "Estes documentos podem não ser validados corretamente pelo revisor.",
      })
    }

    // ③ Documentos ainda processando
    if (overview && overview.docsProcessing > 0) {
      list.push({
        severity: "info",
        icon: <Clock size={13} />,
        label: `${overview.docsProcessing} documento${overview.docsProcessing > 1 ? "s" : ""} ainda em processamento`,
        detail: "O OCR não finalizou — dados podem chegar incompletos ao revisor.",
      })
    }

    // ④ NFs sem match no relatório
    if (overview) {
      const nfSemMatch = overview.totalNotasFiscais - overview.notasFiscaisValidadas
      if (nfSemMatch > 0) {
        list.push({
          severity: "warn",
          icon: <Link2Off size={13} />,
          label: `${nfSemMatch} nota${nfSemMatch > 1 ? "s" : ""} fiscal sem correspondência no relatório`,
          detail: "Verifique se o relatório Excel está atualizado e inclui todas as notas.",
        })
      }
    }

    // ⑤ Linhas do relatório com status divergente
    if (reportDetails) {
      const divergentes = reportDetails.filter(
        (r) => r.excelStatus && r.excelStatus.toUpperCase() !== "OK",
      )
      if (divergentes.length > 0) {
        const preview = divergentes
          .slice(0, 3)
          .map((r) => r.documentNumber ?? r.supplierName ?? "—")
          .join(", ")
        list.push({
          severity: "warn",
          icon: <AlertTriangle size={13} />,
          label: `${divergentes.length} linha${divergentes.length > 1 ? "s" : ""} do relatório com status divergente`,
          detail: preview + (divergentes.length > 3 ? ` e mais ${divergentes.length - 3}…` : ""),
        })
      }
    }

    // ⑥ Relatório vazio
    if (overview?.totalReportLines === 0) {
      list.push({
        severity: "info",
        icon: <ShieldAlert size={13} />,
        label: "Nenhuma linha de relatório carregada",
        detail: "O revisor não terá base para confrontar os valores declarados.",
      })
    }

    return list
  }, [overview, reportDetails])

  const hasBlocker  = issues.some((i) => i.severity === "error")
  const hasWarnings = issues.some((i) => i.severity === "warn")
  const isClean     = !isLoading && issues.length === 0
  const alertCount  = issues.filter((i) => i.severity !== "info").length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-md gap-0 overflow-hidden rounded-2xl p-0">

        {/* ── Header ── */}
        <DialogHeader className="flex flex-row items-center gap-3 border-b border-border px-5 py-4">
          <div className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
            isClean     ? "bg-green-100"
            : hasBlocker ? "bg-red-100"
            : "bg-amber-100",
          )}>
            {isClean
              ? <CheckCircle2 size={17} className="text-green-600" />
              : hasBlocker
              ? <XCircle size={17} className="text-red-600" />
              : <AlertTriangle size={17} className="text-amber-600" />
            }
          </div>
          <div>
            <DialogTitle className="text-sm font-semibold leading-none">
              Revisão antes do envio
            </DialogTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {isLoading
                ? "Analisando documentos…"
                : isClean
                ? "Tudo pronto para enviar para análise."
                : `${alertCount > 0 ? alertCount : issues.length} ${alertCount === 1 ? "ponto requer" : "pontos requerem"} atenção`
              }
            </p>
          </div>
        </DialogHeader>

        {/* ── Body ── */}
        <div className="px-5 py-4">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2.5 py-8 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" />
              <span className="text-sm">Verificando documentos e relatório…</span>
            </div>
          ) : isClean ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 size={36} className="text-green-500" />
              <div className="space-y-1">
                <p className="text-sm font-medium">Prestação pronta para análise</p>
                <p className="text-xs text-muted-foreground max-w-[280px]">
                  Todos os documentos foram processados e o relatório está em ordem.
                  O revisor receberá acesso imediato após o envio.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {issues.map((issue, i) => <IssueRow key={i} issue={issue} />)}

              {!hasBlocker && (
                <>
                  <Separator className="my-3" />
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Você pode enviar mesmo com os avisos acima. O revisor terá visibilidade
                    completa das pendências durante a análise e poderá solicitar ajustes.
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <DialogFooter className="gap-2 border-t border-border bg-muted/20 px-5 py-4">
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            size="sm"
            className="gap-1.5"
            disabled={hasBlocker || isLoading || isPending}
            onClick={() => { onConfirm(); onOpenChange(false) }}
          >
            {isPending
              ? <><Loader2 size={13} className="animate-spin" /> Enviando…</>
              : <><Send size={13} /> {hasWarnings ? "Enviar mesmo assim" : "Confirmar envio"}</>
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
