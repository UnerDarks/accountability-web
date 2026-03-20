"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"
import type { DocumentFlagModel } from "@/modules/analysis/model/DocumentFlagModel"
import type {
  DiscrepancyType,
  ReconciliationDocumentSummary,
  ReconciliationModel,
} from "@/modules/analysis/model/ReconciliationModel"
import { useDocumentFlagsQuery } from "../../hooks/queries/use-review-query"
import { useResolveFlag, useIgnoreFlag } from "../../hooks/mutations/use-review-mutations"
import { DocumentPreviewDialog } from "./document-preview-dialog"
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Flag,
  Link2,
  Link2Off,
  Loader2,
  ScanEye,
  XCircle,
} from "lucide-react"
import { useState } from "react"

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(v: number | null) {
  if (v == null) return "—"
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

function fmtDate(iso: string | null) {
  if (!iso) return "—"
  const [y, m, d] = iso.split("-")
  return `${d}/${m}/${y}`
}

const DOC_STATUS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  UPLOADED:      { label: "Enviado",       color: "border-slate-200 bg-slate-50 text-slate-600",    icon: <Clock size={10} /> },
  PROCESSING:    { label: "Processando",   color: "border-blue-200 bg-blue-50 text-blue-700",       icon: <Loader2 size={10} className="animate-spin" /> },
  OCR_COMPLETED: { label: "OCR Concluído", color: "border-violet-200 bg-violet-50 text-violet-700", icon: <Eye size={10} /> },
  VALIDATED:     { label: "Validado",      color: "border-green-200 bg-green-50 text-green-700",    icon: <CheckCircle2 size={10} /> },
  FAILED:        { label: "Falhou",        color: "border-red-200 bg-red-50 text-red-600",          icon: <XCircle size={10} /> },
}

const FLAG_TYPE_LABEL: Record<string, string> = {
  VALOR_DIVERGENTE:    "Valor Divergente",
  DOCUMENTO_ILEGIVEL:  "Ilegível",
  DADOS_INCOMPLETOS:   "Dados Incompletos",
  DUPLICADO:           "Duplicado",
  DOCUMENTO_INCORRETO: "Doc. Incorreto",
  OUTROS:              "Outros",
}

const SEV_COLOR: Record<string, string> = {
  LOW:    "border-slate-200 bg-slate-50 text-slate-600",
  MEDIUM: "border-amber-200 bg-amber-50 text-amber-700",
  HIGH:   "border-orange-200 bg-orange-50 text-orange-700",
  URGENT: "border-red-200 bg-red-50 text-red-600",
}

const DISCREPANCY_LABEL: Record<DiscrepancyType, string> = {
  AMOUNT_MISMATCH:          "Valor divergente",
  SUPPLIER_MISMATCH:        "Fornecedor diverge",
  DATE_MISMATCH:            "Datas distantes",
  DOCUMENT_NUMBER_MISMATCH: "Nº documento diverge",
}

// ── Linked Document Panel ─────────────────────────────────────────────────────

interface LinkedDocPanelProps {
  linked: ReconciliationDocumentSummary
  linkedType: "NOTA_FISCAL" | "RECEIPT"
  discrepancies: DiscrepancyType[]
  difference: number | null
  reconStatus: string
  onPreview?: (docId: string, name: string) => void
}

function LinkedDocPanel({ linked, linkedType, discrepancies, difference, reconStatus, onPreview }: LinkedDocPanelProps) {
  const isMatched  = reconStatus === "MATCHED"
  const isPartial  = reconStatus === "PARTIAL_MATCH"
  const typeLabel  = linkedType === "NOTA_FISCAL" ? "Nota Fiscal vinculada" : "Comprovante vinculado"

  const bannerCls = isMatched
    ? "border-green-200 bg-green-50 text-green-700"
    : isPartial
    ? "border-amber-200 bg-amber-50 text-amber-700"
    : "border-border bg-muted/30 text-muted-foreground"

  return (
    <div className="space-y-2.5">
      {/* Status banner */}
      <div className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium", bannerCls)}>
        {isMatched  && <><Link2 size={13} /> Par conciliado com sucesso</>}
        {isPartial  && <><AlertTriangle size={13} /> Par encontrado com divergências</>}
        {!isMatched && !isPartial && <><Link2Off size={13} /> Par não conciliado</>}
      </div>

      {/* Linked doc info */}
      <div className="rounded-lg border border-border bg-muted/20 overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-3 py-2">
          <ArrowLeftRight size={11} className="text-muted-foreground" />
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
            {typeLabel}
          </span>
          {linked.fileUrl && (
            <button
              onClick={() => onPreview?.(linked.id, linked.fileName)}
              className="ml-auto text-[10px] text-primary hover:underline flex items-center gap-1"
            >
              <ScanEye size={10} /> Visualizar
            </button>
          )}
        </div>
        <div className="divide-y divide-border">
          {[
            { label: "Arquivo",       value: linked.fileName },
            { label: "Pasta",         value: linked.folderName },
            { label: "Fornecedor",    value: linked.supplierName },
            { label: "CNPJ",          value: linked.supplierCnpj, mono: true },
            { label: "Nº Documento",  value: linked.documentNumber, mono: true },
            { label: "Data",          value: linked.documentDate ? fmtDate(linked.documentDate) : null },
            { label: "Valor Total",   value: linked.totalAmount != null ? fmt(linked.totalAmount) : null },
          ].filter(r => r.value).map(row => (
            <div key={row.label} className="flex items-center justify-between px-3 py-1.5 gap-4">
              <span className="text-[11px] text-muted-foreground shrink-0">{row.label}</span>
              <span className={cn(
                "text-[11px] font-medium text-foreground text-right truncate",
                (row as any).mono && "font-mono"
              )}>
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {/* Difference */}
        {difference != null && (
          <div className={cn(
            "flex items-center justify-between border-t px-3 py-2",
            Math.abs(difference) < 0.01
              ? "border-green-200 bg-green-50/60"
              : "border-amber-200 bg-amber-50/60",
          )}>
            <span className="text-[11px] text-muted-foreground">Diferença de valor</span>
            <span className={cn(
              "text-[11px] font-bold tabular-nums",
              Math.abs(difference) < 0.01 ? "text-green-700" : "text-amber-700",
            )}>
              {Math.abs(difference) < 0.01 ? "✓ Valores conferem" : `${difference > 0 ? "+" : ""}${fmt(difference)}`}
            </span>
          </div>
        )}
      </div>

      {/* Discrepancies */}
      {discrepancies.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {discrepancies.map(d => (
            <Badge
              key={d}
              variant="outline"
              className="text-[10px] border-amber-200 bg-amber-50 text-amber-700 gap-1"
            >
              <AlertTriangle size={9} />
              {DISCREPANCY_LABEL[d]}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Flag card ─────────────────────────────────────────────────────────────────

function FlagCard({ flag, documentId }: { flag: DocumentFlagModel; documentId: string }) {
  const resolve = useResolveFlag(documentId)
  const ignore = useIgnoreFlag(documentId)

  const statusStyle =
    flag.flagStatus === "RESOLVED" ? "border-green-100 bg-green-50/60 opacity-70" :
    flag.flagStatus === "IGNORED"  ? "border-border bg-muted/40 opacity-60" :
    "border-red-100 bg-red-50/50"

  return (
    <div className={cn("rounded-lg border p-3 space-y-2", statusStyle)}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-foreground">
            {FLAG_TYPE_LABEL[flag.flagType] ?? flag.flagType}
          </span>
          <Badge variant="outline" className={cn("text-[10px]", SEV_COLOR[flag.serverty])}>
            {flag.serverty}
          </Badge>
          {flag.flagStatus !== "OPEN" && (
            <Badge variant="outline" className={cn("text-[10px]",
              flag.flagStatus === "RESOLVED"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-border text-muted-foreground"
            )}>
              {flag.flagStatus === "RESOLVED" ? "Resolvido" : "Ignorado"}
            </Badge>
          )}
        </div>
        <Flag size={12} className={flag.flagStatus === "OPEN" ? "text-red-500 shrink-0" : "text-muted-foreground/40 shrink-0"} />
      </div>

      {flag.note && <p className="text-xs text-muted-foreground leading-relaxed">{flag.note}</p>}

      <div className="flex items-center justify-between">
        <p className="text-[10px] text-muted-foreground">
          {flag.flaggedBy.username} · source: {flag.source}
        </p>
        {flag.flagStatus === "OPEN" && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => resolve.mutate({ flagId: flag.id })}
              disabled={resolve.isPending || ignore.isPending}
              className="text-[11px] font-medium text-green-700 hover:underline disabled:opacity-40"
            >
              {resolve.isPending ? "…" : "Resolver"}
            </button>
            <span className="text-muted-foreground/40 text-xs">·</span>
            <button
              onClick={() => ignore.mutate(flag.id)}
              disabled={resolve.isPending || ignore.isPending}
              className="text-[11px] text-muted-foreground hover:underline disabled:opacity-40"
            >
              {ignore.isPending ? "…" : "Ignorar"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface Props {
  doc: DocumentReviewModel | null
  open: boolean
  onOpenChange: (v: boolean) => void
  onAddFlag: (doc: DocumentReviewModel) => void
  reconciliation?: ReconciliationModel
}

// ── Sheet ─────────────────────────────────────────────────────────────────────

export function DocumentDetailSheet({ doc, open, onOpenChange, onAddFlag, reconciliation }: Props) {
  const { data: flags = [], isLoading: flagsLoading } = useDocumentFlagsQuery(
    doc?.id ?? ""
  )
  const openFlags   = flags.filter(f => f.flagStatus === "OPEN")
  const closedFlags = flags.filter(f => f.flagStatus !== "OPEN")

  const [previewOpen,     setPreviewOpen]     = useState(false)
  const [previewDocId,    setPreviewDocId]    = useState("")
  const [previewFileName, setPreviewFileName] = useState("")

  function openPreview(docId: string, name: string) {
    setPreviewDocId(docId)
    setPreviewFileName(name)
    setPreviewOpen(true)
  }

  if (!doc) return null

  const st    = DOC_STATUS[doc.status] ?? DOC_STATUS.UPLOADED
  const isNF  = doc.documentType === "NOTA_FISCAL"
  const isRcpt = doc.documentType === "RECEIPT"

  // ── Encontra o par na conciliação ─────────────────────────────────────────
  const reconItem = reconciliation?.items.find(item =>
    item.nf?.id === doc.id || item.receipt?.id === doc.id
  )

  const linkedDoc: ReconciliationDocumentSummary | null | undefined = reconItem
    ? (isNF ? reconItem.receipt : reconItem.nf)
    : undefined

  const linkedType = isNF ? "RECEIPT" : "NOTA_FISCAL"

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg flex flex-col gap-0 p-0 overflow-hidden">

        {/* ── Sheet header ─── */}
        <SheetHeader className="flex-row items-start gap-3 border-b border-border px-5 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <FileText size={16} className="text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <SheetTitle className="truncate text-sm font-semibold leading-snug text-foreground">
              {doc.fileName}
            </SheetTitle>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge variant="outline" className={cn("gap-1 text-[10px]", st.color)}>
                {st.icon} {st.label}
              </Badge>
              <Badge variant="outline" className="text-[10px] text-muted-foreground">
                {doc.documentType.replace("_", " ")}
              </Badge>
              <span className="text-[10px] text-muted-foreground">📁 {doc.folderName}</span>
            </div>
          </div>
        </SheetHeader>

        {/* ── Body ─── */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">

          {/* Match status com relatório */}
          {isNF && (
            <div className={cn(
              "flex items-center gap-2 rounded-lg border p-3 text-sm font-medium",
              doc.hasDocument
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-amber-200 bg-amber-50 text-amber-700"
            )}>
              {doc.hasDocument
                ? <><CheckCircle2 size={15} /> Conferido com o relatório</>
                : <><AlertTriangle size={15} /> Sem correspondência no relatório</>
              }
            </div>
          )}

          {/* ── Conciliação NF ↔ Comprovante ── */}
          {(isNF || isRcpt) && reconItem && (
            <>
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Conciliação NF ↔ Comprovante
                </p>
                {linkedDoc ? (
                  <LinkedDocPanel
                    linked={linkedDoc}
                    linkedType={linkedType as "NOTA_FISCAL" | "RECEIPT"}
                    discrepancies={reconItem.discrepancies}
                    difference={reconItem.difference}
                    reconStatus={reconItem.status}
                    onPreview={openPreview}
                  />
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-700">
                    <Link2Off size={13} />
                    {isNF ? "Nenhum comprovante vinculado encontrado" : "Nenhuma NF vinculada encontrada"}
                  </div>
                )}
              </div>
              <Separator />
            </>
          )}

          {/* OCR data */}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Dados OCR
            </p>
            {!doc.ocr ? (
              <p className="text-xs text-muted-foreground italic">
                {doc.status === "PROCESSING" ? "Processamento OCR em andamento…" : "Dados não disponíveis."}
              </p>
            ) : (
              <div className="rounded-lg border border-border bg-muted/20 divide-y divide-border">
                {[
                  { label: "Fornecedor",    value: doc.ocr.supplierName },
                  { label: "CNPJ",          value: doc.ocr.supplierCnpj, mono: true },
                  { label: "Nº Documento",  value: doc.ocr.documentNumber, mono: true },
                  { label: "Data Emissão",  value: fmtDate(doc.ocr.documentDate) },
                  { label: "Valor Total",   value: fmt(doc.ocr.totalAmount) },
                  ...(doc.ocr.netAmount != null
                    ? [{ label: "Valor Líquido", value: fmt(doc.ocr.netAmount) }]
                    : []),
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between px-3 py-2 gap-4">
                    <span className="text-xs text-muted-foreground shrink-0">{row.label}</span>
                    <span className={cn(
                      "text-xs font-medium text-foreground text-right truncate",
                      (row as any).mono && "font-mono"
                    )}>
                      {row.value ?? "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Flags */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Flags {openFlags.length > 0 && (
                  <span className="ml-1 rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                    {openFlags.length} abertas
                  </span>
                )}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="h-7 gap-1.5 border-dashed text-xs text-muted-foreground hover:border-red-300 hover:text-red-600"
                onClick={() => onAddFlag(doc)}
              >
                <Flag size={11} /> Adicionar
              </Button>
            </div>

            {flagsLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : flags.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                Nenhuma flag para este documento
              </p>
            ) : (
              <div className="space-y-2">
                {openFlags.map(f => <FlagCard key={f.id} flag={f} documentId={doc.id} />)}
                {closedFlags.length > 0 && (
                  <details className="group">
                    <summary className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground list-none">
                      + {closedFlags.length} flag{closedFlags.length > 1 ? "s" : ""} fechada{closedFlags.length > 1 ? "s" : ""}
                    </summary>
                    <div className="mt-2 space-y-2">
                      {closedFlags.map(f => <FlagCard key={f.id} flag={f} documentId={doc.id} />)}
                    </div>
                  </details>
                )}
              </div>
            )}
          </div>

          {/* Preview button */}
          {doc.fileUrl && (
            <>
              <Separator />
              <Button
                variant="default"
                size="sm"
                className="h-8 gap-1.5 text-xs w-full"
                onClick={() => openPreview(doc.id, doc.fileName)}
              >
                <ScanEye size={13} /> Visualizar arquivo original
              </Button>
            </>
          )}
        </div>
      </SheetContent>

      {/* Document preview dialog — lives outside SheetContent so it renders on top */}
      <DocumentPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        documentId={previewDocId}
        fileName={previewFileName}
      />
    </Sheet>
  )
}
