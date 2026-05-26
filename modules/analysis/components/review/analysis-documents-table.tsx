"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"
import {
  AlertTriangle, ArrowUpDown, CheckCircle2,
  ChevronDown, ChevronUp, FileText, Flag, Search,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useDebounce } from "@/hooks/use-debounce"

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(v: number | null) {
  if (v == null) return null
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

function fmtDate(iso: string | null) {
  if (!iso) return null
  const [y, m, d] = iso.split("-")
  return `${d}/${m}/${y}`
}

const OCR_STATUS: Record<string, { label: string; dot: string }> = {
  UPLOADED:      { label: "Aguardando",  dot: "bg-slate-400" },
  PROCESSING:    { label: "Processando", dot: "bg-blue-500 animate-pulse" },
  OCR_COMPLETED: { label: "OCR OK",      dot: "bg-violet-500" },
  VALIDATED:     { label: "Validado",    dot: "bg-green-500" },
  FAILED:        { label: "Falhou",      dot: "bg-red-500" },
}

const OCR_STATUS_ORDER: Record<string, number> = {
  FAILED: 0, PROCESSING: 1, UPLOADED: 2, OCR_COMPLETED: 3, VALIDATED: 4,
}

const TYPE_LABEL: Record<string, string> = {
  NOTA_FISCAL:    "NF",
  RECEIPT:        "Recibo",
  BANK_STATEMENT: "Extrato",
}

const TYPE_COLOR: Record<string, string> = {
  NOTA_FISCAL:    "border-blue-200 bg-blue-50 text-blue-700",
  RECEIPT:        "border-purple-200 bg-purple-50 text-purple-700",
  BANK_STATEMENT: "border-teal-200 bg-teal-50 text-teal-700",
}

// ── Sort ──────────────────────────────────────────────────────────────────────

type SortKey = "fileName" | "documentType" | "supplierName" | "documentNumber" | "documentDate" | "totalAmount" | "status" | "hasDocument" | "openFlagsCount"
type SortDir = "asc" | "desc"

function compareRows(a: DocumentReviewModel, b: DocumentReviewModel, key: SortKey, dir: SortDir): number {
  let result = 0

  switch (key) {
    case "fileName":
      result = a.fileName.localeCompare(b.fileName)
      break
    case "documentType":
      result = a.documentType.localeCompare(b.documentType)
      break
    case "supplierName":
      result = (a.ocr?.supplierName ?? "").localeCompare(b.ocr?.supplierName ?? "")
      break
    case "documentNumber":
      result = (a.ocr?.documentNumber ?? "").localeCompare(b.ocr?.documentNumber ?? "")
      break
    case "documentDate":
      result = (a.ocr?.documentDate ?? "").localeCompare(b.ocr?.documentDate ?? "")
      break
    case "totalAmount":
      result = (a.ocr?.totalAmount ?? -1) - (b.ocr?.totalAmount ?? -1)
      break
    case "status":
      result = (OCR_STATUS_ORDER[a.status] ?? 0) - (OCR_STATUS_ORDER[b.status] ?? 0)
      break
    case "hasDocument":
      result = Number(a.hasDocument) - Number(b.hasDocument)
      break
    case "openFlagsCount":
      result = a.openFlagsCount - b.openFlagsCount
      break
  }

  return dir === "asc" ? result : -result
}

// ── SortableHeader ────────────────────────────────────────────────────────────

function SortableHeader({
  label,
  sortKey,
  active,
  dir,
  align = "left",
  onClick,
}: {
  label: string
  sortKey: SortKey
  active: boolean
  dir: SortDir
  align?: "left" | "right" | "center"
  onClick: (key: SortKey) => void
}) {
  return (
    <th
      className={cn(
        "px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide cursor-pointer select-none whitespace-nowrap",
        "hover:text-foreground transition-colors",
        active ? "text-foreground" : "text-muted-foreground",
        align === "right" && "text-right",
        align === "center" && "text-center",
        align === "left" && "text-left",
      )}
      onClick={() => onClick(sortKey)}
    >
      <span className="inline-flex items-center gap-1">
        {align === "right" && (
          <SortIcon active={active} dir={dir} />
        )}
        {label}
        {align !== "right" && (
          <SortIcon active={active} dir={dir} />
        )}
      </span>
    </th>
  )
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown size={10} className="opacity-30" />
  return dir === "asc"
    ? <ChevronUp size={11} className="text-primary" />
    : <ChevronDown size={11} className="text-primary" />
}

// ── Types ─────────────────────────────────────────────────────────────────────

type FilterView = "all" | "no_match" | "flagged" | "failed"

interface Props {
  documents: DocumentReviewModel[]
  isLoading: boolean
  onSelectDoc: (doc: DocumentReviewModel) => void
  onAddFlag: (doc: DocumentReviewModel) => void
  viewedDocIds?: Set<string>
}

const PAGE_SIZE = 25

// ── Component ─────────────────────────────────────────────────────────────────

export function AnalysisDocumentsTable({ documents, isLoading, onSelectDoc, onAddFlag, viewedDocIds }: Props) {
  const [searchInput, setSearchInput] = useState("")
  const [typeFilter, setTypeFilter]   = useState<string>("all")
  const [viewFilter, setViewFilter]   = useState<FilterView>("all")
  const [page, setPage]               = useState(0)
  const [sortKey, setSortKey]         = useState<SortKey>("fileName")
  const [sortDir, setSortDir]         = useState<SortDir>("asc")

  const search = useDebounce(searchInput, 250)

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(d => d === "asc" ? "desc" : "asc")
    } else {
      setSortKey(key)
      setSortDir("asc")
    }
    setPage(0)
  }

  const filtered = useMemo(() => {
    let rows = documents

    if (typeFilter !== "all")
      rows = rows.filter(d => d.documentType === typeFilter)

    if (viewFilter === "no_match")
      rows = rows.filter(d => d.documentType === "NOTA_FISCAL" && !d.hasDocument)
    else if (viewFilter === "flagged")
      rows = rows.filter(d => d.openFlagsCount > 0)
    else if (viewFilter === "failed")
      rows = rows.filter(d => d.status === "FAILED")

    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(d =>
        d.fileName.toLowerCase().includes(q) ||
        d.ocr?.supplierName?.toLowerCase().includes(q) ||
        d.ocr?.documentNumber?.toLowerCase().includes(q) ||
        d.folderName?.toLowerCase().includes(q)
      )
    }

    return [...rows].sort((a, b) => compareRows(a, b, sortKey, sortDir))
  }, [documents, typeFilter, viewFilter, search, sortKey, sortDir])

  const pageCount = Math.ceil(filtered.length / PAGE_SIZE)
  const pageRows  = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const counts = useMemo(() => ({
    all:      documents.length,
    no_match: documents.filter(d => d.documentType === "NOTA_FISCAL" && !d.hasDocument).length,
    flagged:  documents.filter(d => d.openFlagsCount > 0).length,
    failed:   documents.filter(d => d.status === "FAILED").length,
  }), [documents])

  function handleFilterView(v: FilterView) { setViewFilter(v); setPage(0) }

  const VIEW_TABS: { key: FilterView; label: string; accent?: string }[] = [
    { key: "all",      label: "Todos" },
    { key: "no_match", label: "Sem NF",    accent: counts.no_match > 0 ? "text-amber-600" : undefined },
    { key: "flagged",  label: "Com Flags", accent: counts.flagged > 0  ? "text-red-600"   : undefined },
    { key: "failed",   label: "Falha OCR", accent: counts.failed > 0   ? "text-red-600"   : undefined },
  ]

  // shorthand to build SortableHeader props
  const sh = (label: string, key: SortKey, align?: "left" | "right" | "center") => ({
    label, sortKey: key, active: sortKey === key, dir: sortDir, align, onClick: handleSort,
  })

  return (
    <div className="flex flex-col gap-3">

      {/* ── Filters ── */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar arquivo, fornecedor, nº documento…"
            value={searchInput}
            onChange={e => { setSearchInput(e.target.value); setPage(0) }}
            className="h-8 pl-8 text-sm"
          />
        </div>
        <Select value={typeFilter} onValueChange={v => { if (v !== null) { setTypeFilter(v); setPage(0) } }}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="NOTA_FISCAL">Nota Fiscal</SelectItem>
            <SelectItem value="RECEIPT">Recibo</SelectItem>
            <SelectItem value="BANK_STATEMENT">Extrato</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* ── View tabs ── */}
      <div className="flex gap-1 border-b border-border">
        {VIEW_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => handleFilterView(tab.key)}
            className={cn(
              "relative px-3 py-2 text-xs font-medium transition-colors",
              viewFilter === tab.key
                ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-primary"
                : "text-muted-foreground hover:text-foreground",
              tab.accent && viewFilter !== tab.key && tab.accent,
            )}
          >
            {tab.label}
            <span className={cn(
              "ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold",
              viewFilter === tab.key ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
            )}>
              {counts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {/* ── Table ── */}
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="w-10 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">#</th>
                <SortableHeader {...sh("Arquivo",    "fileName")} />
                <SortableHeader {...sh("Tipo",       "documentType")} />
                <SortableHeader {...sh("Fornecedor", "supplierName")} />
                <SortableHeader {...sh("Nº Doc",     "documentNumber")} />
                <SortableHeader {...sh("Emissão",    "documentDate")} />
                <SortableHeader {...sh("Valor",      "totalAmount",    "right")} />
                <SortableHeader {...sh("OCR",        "status",         "center")} />
                <SortableHeader {...sh("Match",      "hasDocument",    "center")} />
                <SortableHeader {...sh("Flags",      "openFlagsCount", "center")} />
                <th className="w-16 px-3 py-2.5" />
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 11 }).map((_, j) => (
                      <td key={j} className="px-3 py-2.5">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    Nenhum documento encontrado
                  </td>
                </tr>
              ) : (
                pageRows.map((doc, idx) => {
                  const globalIdx      = page * PAGE_SIZE + idx + 1
                  const st             = OCR_STATUS[doc.status] ?? OCR_STATUS.UPLOADED
                  const isNF           = doc.documentType === "NOTA_FISCAL"
                  const isProblematic  = doc.openFlagsCount > 0 || (isNF && !doc.hasDocument) || doc.status === "FAILED"

                  return (
                    <tr
                      key={doc.id}
                      onClick={() => onSelectDoc(doc)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-muted/40",
                        isProblematic && "bg-red-50/30 hover:bg-red-50/50",
                        viewedDocIds?.has(doc.id) && !isProblematic && "border-l-2 border-l-green-400",
                      )}
                    >
                      {/* # */}
                      <td className="px-3 py-2.5 text-xs text-muted-foreground">
                        {viewedDocIds?.has(doc.id)
                          ? <span className="text-green-500 font-bold">✓</span>
                          : globalIdx
                        }
                      </td>

                      {/* Arquivo */}
                      <td className="max-w-[180px] px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <FileText size={13} className="shrink-0 text-muted-foreground/60" />
                          <span className="truncate text-xs font-medium text-foreground" title={doc.fileName}>
                            {doc.fileName}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-muted-foreground">📁 {doc.folderName}</p>
                      </td>

                      {/* Tipo */}
                      <td className="px-3 py-2.5">
                        <Badge variant="outline" className={cn("text-[10px] whitespace-nowrap", TYPE_COLOR[doc.documentType])}>
                          {TYPE_LABEL[doc.documentType] ?? doc.documentType}
                        </Badge>
                      </td>

                      {/* Fornecedor */}
                      <td className="max-w-[160px] px-3 py-2.5">
                        <span className="block truncate text-xs text-foreground" title={doc.ocr?.supplierName ?? undefined}>
                          {doc.ocr?.supplierName ?? <span className="text-muted-foreground/50">—</span>}
                        </span>
                      </td>

                      {/* Nº Doc */}
                      <td className="px-3 py-2.5">
                        <span className="font-mono text-xs text-foreground">
                          {doc.ocr?.documentNumber ?? <span className="text-muted-foreground/50">—</span>}
                        </span>
                      </td>

                      {/* Data */}
                      <td className="px-3 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                        {fmtDate(doc.ocr?.documentDate ?? null) ?? "—"}
                      </td>

                      {/* Valor */}
                      <td className="px-3 py-2.5 text-right">
                        <span className="text-xs font-semibold text-foreground whitespace-nowrap">
                          {fmt(doc.ocr?.totalAmount ?? null) ?? <span className="text-muted-foreground/50">—</span>}
                        </span>
                      </td>

                      {/* OCR status */}
                      <td className="px-3 py-2.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", st.dot)} />
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">{st.label}</span>
                        </div>
                      </td>

                      {/* Match */}
                      <td className="px-3 py-2.5 text-center">
                        {isNF ? (
                          doc.hasDocument
                            ? <CheckCircle2 size={14} className="mx-auto text-green-500" />
                            : <AlertTriangle size={14} className="mx-auto text-amber-500" />
                        ) : (
                          <span className="text-muted-foreground/30 text-xs">—</span>
                        )}
                      </td>

                      {/* Flags */}
                      <td className="px-3 py-2.5 text-center">
                        {doc.openFlagsCount > 0 ? (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                            <Flag size={9} />{doc.openFlagsCount}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/30 text-xs">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-2.5" onClick={e => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-red-600"
                          title="Adicionar flag"
                          onClick={() => onAddFlag(doc)}
                        >
                          <Flag size={12} />
                        </Button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        {!isLoading && pageCount > 1 && (
          <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2.5">
            <p className="text-xs text-muted-foreground">
              {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} de {filtered.length} documentos
            </p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setPage(0)} disabled={page === 0}>«</Button>
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setPage(p => p - 1)} disabled={page === 0}>Anterior</Button>
              <span className="px-2 text-xs text-muted-foreground">{page + 1} / {pageCount}</span>
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setPage(p => p + 1)} disabled={page >= pageCount - 1}>Próximo</Button>
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setPage(pageCount - 1)} disabled={page >= pageCount - 1}>»</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
