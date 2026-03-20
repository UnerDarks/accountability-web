"use client"

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { AccountabilityModel, AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, ClipboardList, SearchX } from "lucide-react"
import { analysisColumns } from "./analysis-columns"
import { StartReviewDialog } from "../dialog/start-review-dialog"

interface Props {
  search: string
  status: AccountabilityStatus | "all"
  data: AccountabilityModel[]
  isLoading: boolean
  isError: boolean
}

// Statuses que pertencem ao fluxo de análise
const ANALYSIS_STATUSES: AccountabilityStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "READY_FOR_APPROVAL",
  "ADJUSTMENT_REQUESTED",
  "APPROVED",
  "REJECTED",
]

export function AnalysisTable({ search, status, data, isLoading, isError }: Props) {
  const router = useRouter()

  // Dialog de confirmação de início de análise
  const [selectedItem, setSelectedItem] = useState<AccountabilityModel | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)

  // Filtra apenas registros do fluxo de análise (exclui DRAFT, CANCELLED, RESUBMITTED)
  const analysisData = useMemo(
    () => data.filter((a) => ANALYSIS_STATUSES.includes(a.status)),
    [data],
  )

  const columnFilters = useMemo(
    () => (status === "all" ? [] : [{ id: "status", value: status }]),
    [status],
  )

  const memoColumns = useMemo(() => analysisColumns, [])

  const table = useReactTable({
    data: analysisData,
    columns: memoColumns,
    globalFilterFn: "includesString",
    initialState: {
      pagination: { pageSize: 8 },
    },
    state: {
      globalFilter: search,
      columnFilters,
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  // Lógica de clique na linha:
  // - SUBMITTED → abre dialog de confirmação (ainda não iniciou análise)
  // - demais   → navega direto para a tela de detalhes
  function handleRowClick(item: AccountabilityModel) {
    if (item.status === "SUBMITTED") {
      setSelectedItem(item)
      setReviewOpen(true)
    } else {
      router.push(`/app/analysis/${item.id}`)
    }
  }

  const filtered = table.getFilteredRowModel().rows.length
  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const start = filtered === 0 ? 0 : pageIndex * pageSize + 1
  const end = Math.min((pageIndex + 1) * pageSize, filtered)

  return (
    <>
      <div className="rounded-lg border">
        <div className="overflow-x-auto">
          <Table className="w-full">
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id} className="bg-muted">
                  {hg.headers.map((h) => (
                    <TableHead key={h.id}>
                      {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {/* Loading */}
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: analysisColumns.length }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-5 w-full rounded" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : isError ? (
                /* Erro */
                <TableRow>
                  <TableCell colSpan={analysisColumns.length} className="h-64 text-center">
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <AlertCircle className="size-10 opacity-40 text-red-500" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Erro ao carregar os dados</p>
                        <p className="text-xs">Verifique a conexão e tente novamente</p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows.length > 0 ? (
                /* Dados */
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer transition-colors hover:bg-muted/40"
                    onClick={() => handleRowClick(row.original)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                /* Vazio */
                <TableRow>
                  <TableCell colSpan={analysisColumns.length} className="h-64 text-center">
                    {search || status !== "all" ? (
                      <div className="flex flex-col items-center gap-3 text-muted-foreground">
                        <SearchX className="size-10 opacity-40" />
                        <div className="space-y-1">
                          <p className="text-sm font-medium">Nenhum resultado encontrado</p>
                          <p className="text-xs">Tente ajustar os filtros ou o termo de busca</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-muted-foreground">
                        <ClipboardList className="size-10 opacity-40" />
                        <div className="space-y-1">
                          <p className="text-sm font-medium">Nenhuma prestação para análise</p>
                          <p className="text-xs">Registros enviados aparecem aqui para revisão</p>
                        </div>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginação */}
        <div className="flex items-center justify-between border-t px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {isLoading
              ? "Carregando..."
              : `Mostrando ${start}–${end} de ${filtered} registros`}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage() || isLoading}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage() || isLoading}
            >
              Próximo
            </Button>
          </div>
        </div>
      </div>

      {/* Dialog de confirmação — montado fora da tabela para evitar re-renders */}
      <StartReviewDialog
        item={selectedItem}
        open={reviewOpen}
        onOpenChange={(open) => {
          setReviewOpen(open)
          if (!open) setSelectedItem(null)
        }}
      />
    </>
  )
}
