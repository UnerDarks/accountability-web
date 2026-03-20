"use client"

import { cn } from "@/lib/utils"
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"
import { CheckCircle2, Flag } from "lucide-react"

const TYPE_LABEL: Record<string, string> = {
  NOTA_FISCAL:    "Nota Fiscal",
  RECEIPT:        "Recibo",
  BANK_STATEMENT: "Extrato Bancário",
}

interface FlagsTabProps {
  documents: DocumentReviewModel[]
  onSelectDoc?: (doc: DocumentReviewModel) => void
}

export function FlagsTab({ documents, onSelectDoc }: FlagsTabProps) {
  const flagged    = documents.filter(d => d.openFlagsCount > 0)
  const totalFlags = flagged.reduce((s, d) => s + d.openFlagsCount, 0)

  if (flagged.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
          <CheckCircle2 size={20} className="text-green-500" />
        </div>
        <p className="text-sm font-medium">Nenhuma flag aberta</p>
        <p className="text-xs text-muted-foreground">Todos os documentos estão sem pendências</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600">
          {totalFlags} flag{totalFlags > 1 ? "s" : ""} aberta{totalFlags > 1 ? "s" : ""}
        </span>
        <span className="text-xs text-muted-foreground">
          em {flagged.length} documento{flagged.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Documento</th>
              <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Tipo</th>
              <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Fornecedor (OCR)</th>
              <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Pasta</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Flags</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {flagged.map(doc => (
              <tr
                key={doc.id}
                onClick={() => onSelectDoc?.(doc)}
                className={cn(
                  "bg-red-50/20 hover:bg-red-50/40 transition-colors",
                  onSelectDoc && "cursor-pointer",
                )}
              >
                <td className="px-3 py-2.5">
                  <p className="max-w-[200px] truncate text-xs font-medium text-foreground">{doc.fileName}</p>
                </td>
                <td className="px-3 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                  {TYPE_LABEL[doc.documentType] ?? doc.documentType.replace("_", " ")}
                </td>
                <td className="max-w-[180px] px-3 py-2.5">
                  <span className="block truncate text-xs text-muted-foreground">{doc.ocr?.supplierName ?? "—"}</span>
                </td>
                <td className="px-3 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                  {doc.folderName}
                </td>
                <td className="px-3 py-2.5 text-center">
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-600">
                    <Flag size={9} /> {doc.openFlagsCount}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
