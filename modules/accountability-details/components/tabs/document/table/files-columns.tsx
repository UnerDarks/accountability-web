import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  DOCUMENT_TYPE_LABELS,
  DocumentType,
  FileRecord,
} from "@/modules/accountability-details/types/Files"
import { formatBytes } from "@/utils/format-bytes"
import { ColumnDef } from "@tanstack/react-table"
import {
  Eye,
  File,
  FileImage,
  FileSpreadsheet,
  FileText,
  Info,
  Link2,
  Trash2,
} from "lucide-react"
import { FaFilePdf } from "react-icons/fa6"

function formatDateShort(val?: string | number | null): string {
  if (!val) return "—"
  const d = new Date(val)
  return isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
}

function FileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType === "application/pdf")
    return <FaFilePdf className="h-4 w-4 shrink-0 text-red-500" />
  if (mimeType.startsWith("image/"))
    return <FileImage className="h-4 w-4 shrink-0 text-emerald-500" />
  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    mimeType === "text/csv"
  )
    return <FileSpreadsheet className="h-4 w-4 shrink-0 text-green-600" />
  if (mimeType.includes("wordprocessingml") || mimeType.includes("msword"))
    return <FileText className="h-4 w-4 shrink-0 text-blue-500" />
  return <File className="h-4 w-4 shrink-0 text-muted-foreground" />
}

const TYPE_STYLES: Record<DocumentType, string> = {
  NOTA_FISCAL:
    "bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-50",
  RECEIPT:
    "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50",
  BANK_STATEMENT:
    "bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-50",
  SUPPORTING_DOCUMENT:
    "bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-50",
}

export function createFilesColumns({
  onView,
  onDelete,
  onLinkToReport,
}: {
  onView: (file: FileRecord) => void
  onDelete: (file: FileRecord) => void
  onLinkToReport?: (file: FileRecord) => void
}): ColumnDef<FileRecord>[] {
  return [
    {
      accessorKey: "name",
      header: "Nome",
      size: 380,
      cell: ({ row }) => (
        <div className="flex w-full items-center gap-2.5">
          <FileIcon mimeType={row.original.mimeType} />

          <span className="flex-1 truncate text-[13px] font-medium text-foreground">
            {row.original.name}
          </span>

          {!row.original.hasDocument && (
            row.original.documentType === "NOTA_FISCAL" && onLinkToReport ? (
              <Tooltip>
                <TooltipTrigger
                  type="button"
                  onClick={() => onLinkToReport(row.original)}
                  className="flex cursor-pointer items-center justify-center rounded p-0.5 text-amber-500 transition-colors hover:bg-amber-50 hover:text-amber-600"
                >
                  <Link2 className="h-3.5 w-3.5" />
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 shadow-sm"
                >
                  Não consta no relatório — clique para vincular
                </TooltipContent>
              </Tooltip>
            ) : (
              <Tooltip>
                <TooltipTrigger
                  className="flex cursor-default items-center justify-center rounded p-0.5 text-amber-500 transition-colors hover:bg-amber-50"
                >
                  <Info className="h-3.5 w-3.5" />
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 shadow-sm"
                >
                  Documento não consta no relatório
                </TooltipContent>
              </Tooltip>
            )
          )}
        </div>
      ),
    },

    {
      accessorKey: "documentType",
      header: "Tipo",
      size: 140,
      cell: ({ row }) => {
        const type = row.original.documentType
        return (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${TYPE_STYLES[type] ?? "bg-muted text-muted-foreground"}`}
          >
            {DOCUMENT_TYPE_LABELS[type] ?? type}
          </span>
        )
      },
    },

    {
      accessorKey: "size",
      header: "Tamanho",
      size: 90,
      cell: ({ row }) => (
        <span className="text-[13px] text-muted-foreground">
          {formatBytes(row.original.size)}
        </span>
      ),
    },

    {
      accessorKey: "createdAt",
      header: "Data",
      size: 110,
      cell: ({ row }) => (
        <span className="text-[13px] text-muted-foreground">
          {formatDateShort(row.original.createdAt)}
        </span>
      ),
    },

    {
      id: "actions",
      header: "",
      size: 72,
      cell: ({ row }) => (
        <div className="flex justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Tooltip>
            <TooltipTrigger render={<Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted" onClick={() => onView(row.original)} />}>
              <Eye className="h-3.5 w-3.5" />
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              Visualizar
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger render={<Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-red-500 hover:bg-red-50" onClick={() => onDelete(row.original)} />}>
              <Trash2 className="h-3.5 w-3.5" />
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              Excluir
            </TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ]
}
