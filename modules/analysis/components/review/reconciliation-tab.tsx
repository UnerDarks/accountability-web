"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"
import type { AccountabilityReportDetailsModel } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import type {
  DiscrepancyType,
  ReconciliationItemModel,
  ReconciliationModel,
  ReconciliationStatus,
} from "@/modules/analysis/model/ReconciliationModel"
import {
  AlertTriangle, CheckCircle2, ExternalLink,
  FileText, Link2, Link2Off, Scale, Trash2, Plus,
} from "lucide-react"
import { useMemo, useState } from "react"
import {
  useDocumentLinksQuery,
  useCreateDocumentLinkMutation,
  useDeleteDocumentLinkMutation,
} from "@/modules/analysis/hooks/queries/use-review-query"
import { LinkDocumentsDialog } from "@/modules/analysis/components/dialog/link-documents-dialog"

// ── Formatters ────────────────────────────────────────────────────────────────

function fmt(v: number | null | undefined) {
  if (v == null) return "—"
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—"
  const [y, m, d] = iso.split("-")
  return `${d}/${m}/${y}`
}

// ── Discrepancy label map ─────────────────────────────────────────────────────

const DISCREPANCY_LABEL: Record<DiscrepancyType, string> = {
  AMOUNT_MISMATCH:          "Valor diverge",
  SUPPLIER_MISMATCH:        "Fornecedor diverge",
  DATE_MISMATCH:            "Datas distantes",
  DOCUMENT_NUMBER_MISMATCH: "Nº documento diverge",
}

// ── Status config for NF ↔ Receipt ───────────────────────────────────────────

function statusCfg(s: ReconciliationStatus) {
  switch (s) {
    case "MATCHED":
      return { label: "Confere",         icon: <CheckCircle2 size={13} className="text-green-500" />, badgeCls: "border-green-200 bg-green-50 text-green-700" }
    case "PARTIAL_MATCH":
      return { label: "Parcial",         icon: <AlertTriangle size={13} className="text-amber-500" />, badgeCls: "border-amber-200 bg-amber-50 text-amber-700" }
    case "UNMATCHED_NF":
      return { label: "Sem comprovante", icon: <Link2Off size={13} className="text-orange-500" />,     badgeCls: "border-orange-200 bg-orange-50 text-orange-700" }
    case "UNMATCHED_RECEIPT":
      return { label: "Sem NF",          icon: <FileText size={13} className="text-blue-500" />,        badgeCls: "border-blue-200 bg-blue-50 text-blue-700" }
  }
}

// ── View types ────────────────────────────────────────────────────────────────

type RecView = "supplier" | "document" | "nf_receipt"

// ── Props ─────────────────────────────────────────────────────────────────────

interface ReconciliationTabProps {
  accountabilityId: string
  documents: DocumentReviewModel[]
  reportLines: AccountabilityReportDetailsModel[] | undefined
  reconciliation: ReconciliationModel | undefined
  loadingDocs: boolean
  loadingReport: boolean
  loadingReconciliation: boolean
  canLink?: boolean
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ReconciliationTab({
  accountabilityId,
  documents,
  reportLines,
  reconciliation,
  loadingDocs,
  loadingReport,
  loadingReconciliation,
  canLink = false,
}: ReconciliationTabProps) {
  const [view, setView] = useState<RecView>("supplier")
  const isLoading = loadingDocs || loadingReport

  // ── Manual links ───────────────────────────────────────────────────────────
  const { data: manualLinks = [], isLoading: loadingLinks } = useDocumentLinksQuery(accountabilityId)
  const createLinkMutation = useCreateDocumentLinkMutation(accountabilityId)
  const deleteLinkMutation = useDeleteDocumentLinkMutation(accountabilityId)

  const [linkDialogOpen,       setLinkDialogOpen]       = useState(false)
  const [preselectedNfId,      setPreselectedNfId]      = useState<string | undefined>()
  const [preselectedReceiptId, setPreselectedReceiptId] = useState<string | undefined>()

  function openLinkDialog(opts?: { nfId?: string; receiptId?: string }) {
    setPreselectedNfId(opts?.nfId)
    setPreselectedReceiptId(opts?.receiptId)
    setLinkDialogOpen(true)
  }

  async function handleConfirmLink(pairs: { notaFiscalId: string; receiptId: string; note?: string }[]) {
    await Promise.all(pairs.map((p) => createLinkMutation.mutateAsync(p)))
    setLinkDialogOpen(false)
  }

  // ── By Supplier ────────────────────────────────────────────────────────────
  const reportBySupplier = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>()
    for (const r of reportLines ?? []) {
      const key = r.supplierName?.trim() || "Sem fornecedor"
      const cur = map.get(key) ?? { total: 0, count: 0 }
      map.set(key, { total: cur.total + (r.netEmissionValue ?? 0), count: cur.count + 1 })
    }
    return map
  }, [reportLines])

  const ocrBySupplier = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>()
    for (const d of documents) {
      if (!d.ocr?.netAmount) continue
      const key = d.ocr.supplierName?.trim() || "Sem fornecedor"
      const cur = map.get(key) ?? { total: 0, count: 0 }
      map.set(key, { total: cur.total + d.ocr.netAmount, count: cur.count + 1 })
    }
    return map
  }, [documents])

  const supplierRows = useMemo(() => {
    const set = new Set([...reportBySupplier.keys(), ...ocrBySupplier.keys()])
    return Array.from(set).map(supplier => {
      const rep  = reportBySupplier.get(supplier)
      const ocr  = ocrBySupplier.get(supplier)
      const diff = (ocr?.total ?? 0) - (rep?.total ?? 0)
      return { supplier, rep, ocr, diff }
    }).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))
  }, [reportBySupplier, ocrBySupplier])

  const totalReport = useMemo(() =>
    (reportLines ?? []).reduce((s, r) => s + (r.netEmissionValue ?? 0), 0),
    [reportLines],
  )
  const totalOcr = useMemo(() =>
    documents.reduce((s, d) => s + (d.ocr?.netAmount ?? 0), 0),
    [documents],
  )
  const totalDiff = totalOcr - totalReport

  // ── By Document ────────────────────────────────────────────────────────────
  const docRows = useMemo(() => {
    const rows: {
      reportLine: AccountabilityReportDetailsModel | null
      ocrDoc: DocumentReviewModel | null
      key: string
    }[] = []

    const usedDocs = new Set<string>()

    for (const line of reportLines ?? []) {
      if (!line.documentNumber) {
        rows.push({ reportLine: line, ocrDoc: null, key: line.id })
        continue
      }
      const match = documents.find(
        d => d.ocr?.documentNumber === line.documentNumber && !usedDocs.has(d.id),
      )
      if (match) usedDocs.add(match.id)
      rows.push({ reportLine: line, ocrDoc: match ?? null, key: line.id })
    }

    for (const d of documents) {
      if (!d.ocr?.documentNumber || usedDocs.has(d.id)) continue
      rows.push({ reportLine: null, ocrDoc: d, key: d.id })
    }

    return rows
  }, [documents, reportLines])

  // ── NF ↔ Receipt (server-side data) ───────────────────────────────────────
  const matched         = reconciliation?.matched         ?? 0
  const partialMatches  = reconciliation?.partialMatches  ?? 0
  const unmatchedNfs    = reconciliation?.unmatchedNfs    ?? 0
  const unmatchedRcpts  = reconciliation?.unmatchedReceipts ?? 0
  const reconItems      = reconciliation?.items           ?? []

  const VIEWS: { key: RecView; label: string }[] = [
    { key: "supplier",   label: "Por Fornecedor" },
    { key: "document",   label: "Por Documento" },
    { key: "nf_receipt", label: "NF ↔ Comprovante" },
  ]

  return (
    <div className="space-y-4">

      {/* View toggle */}
      <div className="flex gap-1 rounded-lg border border-border bg-muted/30 p-1 w-fit">
        {VIEWS.map(v => (
          <button
            key={v.key}
            onClick={() => setView(v.key)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              view === v.key
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* ── Por Fornecedor ── */}
      {view === "supplier" && (
        <>
          <SummaryBanner
            totalDiff={totalDiff}
            totalReport={totalReport}
            totalOcr={totalOcr}
            matching={supplierRows.filter(r => Math.abs(r.diff) < 0.01 && r.rep && r.ocr).length}
            divergent={supplierRows.filter(r => Math.abs(r.diff) >= 0.01 && r.rep && r.ocr).length}
          />
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-3 py-2.5 text-left   text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Fornecedor</th>
                    <th className="px-3 py-2.5 text-right  text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">Valor Relatório</th>
                    <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Linhas</th>
                    <th className="px-3 py-2.5 text-right  text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">Valor OCR</th>
                    <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Docs</th>
                    <th className="px-3 py-2.5 text-right  text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Diferença</th>
                    <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i}>{Array.from({ length: 7 }).map((_, j) => (
                        <td key={j} className="px-3 py-2.5"><Skeleton className="h-4 w-full" /></td>
                      ))}</tr>
                    ))
                  ) : supplierRows.length === 0 ? (
                    <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">Sem dados para conferência</td></tr>
                  ) : supplierRows.map(({ supplier, rep, ocr, diff }) => {
                    const isOk    = rep && ocr && Math.abs(diff) < 0.01
                    const isDiff  = rep && ocr && Math.abs(diff) >= 0.01
                    const onlyRep = rep && !ocr
                    const onlyOcr = !rep && ocr
                    return (
                      <tr key={supplier} className={cn("transition-colors",
                        isOk ? "hover:bg-green-50/30" : isDiff ? "hover:bg-red-50/20" : "hover:bg-amber-50/30",
                      )}>
                        <td className="max-w-[200px] px-3 py-2.5">
                          <span className="block truncate text-xs font-medium" title={supplier}>{supplier}</span>
                        </td>
                        <td className="px-3 py-2.5 text-right text-xs tabular-nums">{rep ? fmt(rep.total) : <span className="text-muted-foreground">—</span>}</td>
                        <td className="px-3 py-2.5 text-center text-xs text-muted-foreground">{rep?.count ?? "—"}</td>
                        <td className="px-3 py-2.5 text-right text-xs tabular-nums">{ocr ? fmt(ocr.total) : <span className="text-muted-foreground">—</span>}</td>
                        <td className="px-3 py-2.5 text-center text-xs text-muted-foreground">{ocr?.count ?? "—"}</td>
                        <td className={cn("px-3 py-2.5 text-right text-xs font-semibold tabular-nums",
                          isOk ? "text-green-600" : isDiff && diff > 0 ? "text-blue-600" : isDiff ? "text-red-600" : "text-muted-foreground",
                        )}>
                          {(onlyRep || onlyOcr) ? "—" : isOk ? "✓ OK" : `${diff >= 0 ? "+" : ""}${fmt(diff)}`}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {onlyRep && <Badge variant="outline" className="text-[9px] border-amber-200 bg-amber-50 text-amber-700">Sem OCR</Badge>}
                          {onlyOcr && <Badge variant="outline" className="text-[9px] border-blue-200 bg-blue-50 text-blue-700">Sem relatório</Badge>}
                          {isOk    && <Badge variant="outline" className="text-[9px] border-green-200 bg-green-50 text-green-700">Confere</Badge>}
                          {isDiff  && <Badge variant="outline" className="text-[9px] border-red-200 bg-red-50 text-red-600">Divergente</Badge>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {supplierRows.length > 0 && !isLoading && (
              <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2">
                <span className="text-xs text-muted-foreground">{supplierRows.length} fornecedores</span>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-muted-foreground">Relatório: <span className="font-semibold text-foreground">{fmt(totalReport)}</span></span>
                  <span className="text-muted-foreground">OCR: <span className="font-semibold text-foreground">{fmt(totalOcr)}</span></span>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── Por Documento ── */}
      {view === "document" && (
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-3 py-2.5 text-left   text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">Nº Documento</th>
                  <th className="px-3 py-2.5 text-left   text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Fornecedor (Relatório)</th>
                  <th className="px-3 py-2.5 text-right  text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">Valor Relatório</th>
                  <th className="px-3 py-2.5 text-left   text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Arquivo (OCR)</th>
                  <th className="px-3 py-2.5 text-right  text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">Valor OCR</th>
                  <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>{Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-3 py-2.5"><Skeleton className="h-4 w-full" /></td>
                    ))}</tr>
                  ))
                ) : docRows.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">Sem dados disponíveis</td></tr>
                ) : docRows.map(({ reportLine: rl, ocrDoc, key }) => {
                  const hasMatch = rl && ocrDoc
                  const onlyRl  = rl && !ocrDoc
                  const onlyDoc = !rl && ocrDoc
                  const diff    = hasMatch
                    ? (ocrDoc!.ocr?.netAmount ?? 0) - (rl!.netEmissionValue ?? 0)
                    : null

                  return (
                    <tr key={key} className={cn(
                      "transition-colors hover:bg-muted/30",
                      onlyRl  && "bg-amber-50/20",
                      onlyDoc && "bg-blue-50/20",
                      hasMatch && diff !== null && Math.abs(diff) > 0.01 && "bg-red-50/20",
                    )}>
                      <td className="px-3 py-2.5 font-mono text-xs font-medium whitespace-nowrap">
                        {rl?.documentNumber ?? ocrDoc?.ocr?.documentNumber ?? "—"}
                      </td>
                      <td className="max-w-[160px] px-3 py-2.5">
                        <span className="block truncate text-xs" title={rl?.supplierName ?? undefined}>
                          {rl?.supplierName ?? <span className="text-muted-foreground">—</span>}
                        </span>
                        {rl?.emissionDate && (
                          <span className="text-[10px] text-muted-foreground">{fmtDate(rl.emissionDate)}</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right text-xs tabular-nums font-medium">
                        {rl ? fmt(rl.netEmissionValue) : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="max-w-[160px] px-3 py-2.5">
                        {ocrDoc ? (
                          <>
                            <p className="truncate text-xs font-medium">{ocrDoc.fileName}</p>
                            <p className="text-[10px] text-muted-foreground">{ocrDoc.ocr?.supplierName ?? "—"}</p>
                          </>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right text-xs tabular-nums">
                        {ocrDoc ? fmt(ocrDoc.ocr?.netAmount) : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {onlyRl  && <Badge variant="outline" className="text-[9px] border-amber-200 bg-amber-50 text-amber-700">Sem arquivo</Badge>}
                        {onlyDoc && <Badge variant="outline" className="text-[9px] border-blue-200 bg-blue-50 text-blue-700">Sem linha</Badge>}
                        {hasMatch && diff !== null && Math.abs(diff) < 0.01 && (
                          <Badge variant="outline" className="text-[9px] border-green-200 bg-green-50 text-green-700">Confere</Badge>
                        )}
                        {hasMatch && diff !== null && Math.abs(diff) >= 0.01 && (
                          <Badge variant="outline" className="text-[9px] border-red-200 bg-red-50 text-red-600">
                            {diff > 0 ? `+${fmt(diff)}` : fmt(diff)}
                          </Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {docRows.length > 0 && !isLoading && (
            <div className="border-t border-border bg-muted/20 px-4 py-2">
              <span className="text-xs text-muted-foreground">{docRows.length} registros</span>
            </div>
          )}
        </div>
      )}

      {/* ── NF ↔ Comprovante (server-side) ── */}
      {view === "nf_receipt" && (
        <>
          {/* Header with link button */}
          {canLink && (
            <div className="flex items-center justify-end">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 h-8 text-xs"
                onClick={() => openLinkDialog()}
              >
                <Plus className="h-3.5 w-3.5" />
                Vincular manualmente
              </Button>
            </div>
          )}

          {/* Summary pills */}
          {!loadingReconciliation && reconciliation && (
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-[11px] font-medium text-green-700">
                <CheckCircle2 size={11} /> {matched} confere{matched !== 1 ? "m" : ""}
              </span>
              {partialMatches > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700">
                  <AlertTriangle size={11} /> {partialMatches} parcial{partialMatches !== 1 ? "mente vinculados" : "mente vinculado"}
                </span>
              )}
              {unmatchedNfs > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-medium text-orange-700">
                  <Link2Off size={11} /> {unmatchedNfs} NF{unmatchedNfs !== 1 ? "s" : ""} sem comprovante
                </span>
              )}
              {unmatchedRcpts > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
                  <FileText size={11} /> {unmatchedRcpts} comprovante{unmatchedRcpts !== 1 ? "s" : ""} sem NF
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[11px] font-medium text-muted-foreground ml-auto">
                <Scale size={11} />
                Diferença total: <span className={cn(
                  "font-semibold",
                  Math.abs(reconciliation.totalDifference) < 0.01 ? "text-green-700" : "text-red-600",
                )}>{fmt(reconciliation.totalDifference)}</span>
              </span>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-3 py-2.5 text-left   text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Nota Fiscal</th>
                    <th className="px-3 py-2.5 text-left   text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Fornecedor</th>
                    <th className="px-3 py-2.5 text-right  text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">Valor NF</th>
                    <th className="px-3 py-2.5 text-left   text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Comprovante</th>
                    <th className="px-3 py-2.5 text-right  text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">Valor Comp.</th>
                    <th className="px-3 py-2.5 text-right  text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Diferença</th>
                    <th className="px-3 py-2.5 text-left   text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Discrepâncias</th>
                    <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loadingReconciliation ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i}>{Array.from({ length: 8 }).map((_, j) => (
                        <td key={j} className="px-3 py-2.5"><Skeleton className="h-4 w-full" /></td>
                      ))}</tr>
                    ))
                  ) : reconItems.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-sm text-muted-foreground">
                        Nenhuma Nota Fiscal ou Comprovante encontrado
                      </td>
                    </tr>
                  ) : reconItems.map((item, idx) => (
                    <ReconciliationRow
                      key={idx}
                      item={item}
                      canLink={canLink}
                      onLink={(nfId, receiptId) => openLinkDialog({ nfId, receiptId })}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            {reconItems.length > 0 && !loadingReconciliation && (
              <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2">
                <span className="text-xs text-muted-foreground">
                  {reconciliation?.totalNfs ?? 0} NFs · {reconciliation?.totalReceipts ?? 0} comprovantes · {reconItems.length} registros
                </span>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>NFs: <span className="font-semibold text-foreground">{fmt(reconciliation?.totalNfAmount)}</span></span>
                  <span>Comp.: <span className="font-semibold text-foreground">{fmt(reconciliation?.totalReceiptAmount)}</span></span>
                </div>
              </div>
            )}
          </div>

          {/* ── Manual links section ── */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Vínculos Manuais
              </p>
              {manualLinks.length > 0 && (
                <Badge variant="outline" className="text-[10px] py-0 h-4">{manualLinks.length}</Badge>
              )}
            </div>

            {loadingLinks ? (
              <div className="space-y-1.5">
                {[1, 2].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
              </div>
            ) : manualLinks.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-dashed px-4 py-3 text-xs text-muted-foreground">
                <Link2Off className="h-4 w-4 shrink-0" />
                Nenhum vínculo manual criado ainda.
                {canLink && (
                  <button
                    type="button"
                    onClick={() => openLinkDialog()}
                    className="ml-auto text-primary underline-offset-2 hover:underline"
                  >
                    Criar vínculo
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-border">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Nota Fiscal</th>
                      <th className="px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">→</th>
                      <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Comprovante</th>
                      <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Observação</th>
                      {canLink && <th className="px-3 py-2" />}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {manualLinks.map((link) => (
                      <tr key={link.id} className="hover:bg-muted/30 transition-colors">
                        <td className="max-w-[180px] px-3 py-2.5">
                          <p className="truncate font-medium">{link.notaFiscal.fileName}</p>
                          <div className="flex items-center gap-2">
                            {link.notaFiscal.documentNumber && (
                              <span className="font-mono text-[10px] text-muted-foreground">#{link.notaFiscal.documentNumber}</span>
                            )}
                            {link.notaFiscal.amount != null && (
                              <span className="text-[10px] text-muted-foreground">{fmt(link.notaFiscal.amount)}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <Link2 className="h-3.5 w-3.5 text-primary inline" />
                        </td>
                        <td className="max-w-[180px] px-3 py-2.5">
                          <p className="truncate font-medium">{link.receipt.fileName}</p>
                          {link.receipt.amount != null && (
                            <span className="text-[10px] text-muted-foreground">{fmt(link.receipt.amount)}</span>
                          )}
                        </td>
                        <td className="max-w-[200px] px-3 py-2.5">
                          <p className="truncate text-muted-foreground">{link.note ?? "—"}</p>
                        </td>
                        {canLink && (
                          <td className="px-3 py-2.5 text-right">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                              disabled={deleteLinkMutation.isPending}
                              onClick={() => deleteLinkMutation.mutate(link.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Dialog */}
          <LinkDocumentsDialog
            open={linkDialogOpen}
            onOpenChange={setLinkDialogOpen}
            documents={documents}
            isPending={createLinkMutation.isPending}
            onConfirm={handleConfirmLink}
            preselectedNfId={preselectedNfId}
            preselectedReceiptId={preselectedReceiptId}
          />
        </>
      )}
    </div>
  )
}

// ── Reconciliation Row ────────────────────────────────────────────────────────

function ReconciliationRow({
  item,
  canLink,
  onLink,
}: {
  item: ReconciliationItemModel
  canLink?: boolean
  onLink?: (nfId: string | undefined, receiptId: string | undefined) => void
}) {
  const cfg        = statusCfg(item.status)
  const rowBg      = item.status === "MATCHED"
    ? "hover:bg-green-50/20"
    : item.status === "PARTIAL_MATCH"
    ? "bg-amber-50/10 hover:bg-amber-50/30"
    : item.status === "UNMATCHED_NF"
    ? "bg-orange-50/20 hover:bg-orange-50/40"
    : "bg-blue-50/20 hover:bg-blue-50/40"

  return (
    <tr className={cn("transition-colors", rowBg)}>

      {/* Nota Fiscal */}
      <td className="max-w-[160px] px-3 py-2.5">
        {item.nf ? (
          <>
            <div className="flex items-center gap-1">
              <span className="block truncate text-xs font-medium" title={item.nf.fileName}>{item.nf.fileName}</span>
              {item.nf.fileUrl && (
                <a href={item.nf.fileUrl} target="_blank" rel="noreferrer" className="shrink-0 text-muted-foreground hover:text-primary">
                  <ExternalLink size={10} />
                </a>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground">📁 {item.nf.folderName}</p>
            {item.nf.documentNumber && (
              <p className="font-mono text-[10px] text-muted-foreground">#{item.nf.documentNumber}</p>
            )}
          </>
        ) : (
          <span className="text-xs text-muted-foreground italic">—</span>
        )}
      </td>

      {/* Fornecedor */}
      <td className="max-w-[150px] px-3 py-2.5">
        <span className="block truncate text-xs" title={item.nf?.supplierName ?? item.receipt?.supplierName ?? undefined}>
          {item.nf?.supplierName ?? item.receipt?.supplierName ?? <span className="text-muted-foreground">—</span>}
        </span>
        {(item.nf?.supplierCnpj ?? item.receipt?.supplierCnpj) && (
          <span className="font-mono text-[10px] text-muted-foreground">
            {item.nf?.supplierCnpj ?? item.receipt?.supplierCnpj}
          </span>
        )}
      </td>

      {/* Valor NF */}
      <td className="px-3 py-2.5 text-right text-xs tabular-nums font-medium">
        {item.nfAmount != null ? fmt(item.nfAmount) : <span className="text-muted-foreground">—</span>}
      </td>

      {/* Comprovante */}
      <td className="max-w-[160px] px-3 py-2.5">
        {item.receipt ? (
          <>
            <div className="flex items-center gap-1">
              <span className="block truncate text-xs font-medium" title={item.receipt.fileName}>{item.receipt.fileName}</span>
              {item.receipt.fileUrl && (
                <a href={item.receipt.fileUrl} target="_blank" rel="noreferrer" className="shrink-0 text-muted-foreground hover:text-primary">
                  <ExternalLink size={10} />
                </a>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground">📁 {item.receipt.folderName}</p>
            {item.receipt.documentNumber && (
              <p className="font-mono text-[10px] text-muted-foreground">#{item.receipt.documentNumber}</p>
            )}
          </>
        ) : (
          <span className="text-xs text-muted-foreground italic">Sem comprovante</span>
        )}
      </td>

      {/* Valor comprovante */}
      <td className="px-3 py-2.5 text-right text-xs tabular-nums font-medium">
        {item.receiptAmount != null ? fmt(item.receiptAmount) : <span className="text-muted-foreground">—</span>}
      </td>

      {/* Diferença */}
      <td className={cn(
        "px-3 py-2.5 text-right text-xs tabular-nums font-semibold",
        item.difference == null                       ? "text-muted-foreground"
        : Math.abs(item.difference) < 0.01           ? "text-green-600"
        : item.difference > 0                        ? "text-blue-600"
        :                                              "text-red-600",
      )}>
        {item.difference == null
          ? "—"
          : Math.abs(item.difference) < 0.01
          ? "✓ OK"
          : `${item.difference > 0 ? "+" : ""}${fmt(item.difference)}`
        }
      </td>

      {/* Discrepâncias */}
      <td className="px-3 py-2.5">
        {item.discrepancies.length === 0 ? (
          <span className="text-muted-foreground/40 text-xs">—</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {item.discrepancies.map(d => (
              <Badge
                key={d}
                variant="outline"
                className="text-[9px] border-red-200 bg-red-50 text-red-700 whitespace-nowrap"
              >
                {DISCREPANCY_LABEL[d]}
              </Badge>
            ))}
          </div>
        )}
      </td>

      {/* Status + link action */}
      <td className="px-3 py-2.5">
        <div className="flex flex-col items-center gap-1.5">
          <Badge variant="outline" className={cn("text-[9px] gap-1 whitespace-nowrap", cfg.badgeCls)}>
            {cfg.icon}
            {cfg.label}
          </Badge>
          {canLink && (item.status === "UNMATCHED_NF" || item.status === "UNMATCHED_RECEIPT") && (
            <button
              type="button"
              onClick={() => onLink?.(item.nf?.id, item.receipt?.id)}
              className="flex items-center gap-0.5 text-[10px] text-primary hover:underline underline-offset-2"
            >
              <Link2 className="h-3 w-3" />
              Vincular
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

// ── Summary Banner ────────────────────────────────────────────────────────────

function SummaryBanner({
  totalDiff, totalReport, totalOcr, matching, divergent,
}: {
  totalDiff: number
  totalReport: number
  totalOcr: number
  matching: number
  divergent: number
}) {
  const isOk = Math.abs(totalDiff) < 0.01
  return (
    <div className={cn(
      "flex flex-wrap items-center gap-4 rounded-xl border px-4 py-3",
      isOk ? "border-green-200 bg-green-50" : "border-amber-200 bg-amber-50",
    )}>
      <Scale size={16} className={isOk ? "text-green-600" : "text-amber-600"} />
      <div className="flex-1 min-w-0">
        <p className={cn("text-xs font-semibold", isOk ? "text-green-800" : "text-amber-800")}>
          {isOk ? "Valores conferem" : `Divergência total de ${fmt(Math.abs(totalDiff))}`}
        </p>
        <p className={cn("text-[11px]", isOk ? "text-green-600" : "text-amber-600")}>
          Relatório: {fmt(totalReport)} · OCR: {fmt(totalOcr)}
        </p>
      </div>
      <div className="flex items-center gap-3 text-[11px]">
        {matching > 0 && (
          <span className="flex items-center gap-1 text-green-700">
            <CheckCircle2 size={12} /> {matching} confere{matching > 1 ? "m" : ""}
          </span>
        )}
        {divergent > 0 && (
          <span className="flex items-center gap-1 text-red-600">
            <AlertTriangle size={12} /> {divergent} divergente{divergent > 1 ? "s" : ""}
          </span>
        )}
      </div>
    </div>
  )
}
