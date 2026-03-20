"use client"

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { columns } from "./columns"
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
import { AccountabilityModel, AccountabilityStatus } from "../../model/AccountabilityModel"
import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, FileText, SearchX } from "lucide-react"

interface Props {
  search: string
  status: AccountabilityStatus | "all"
  data: AccountabilityModel[]
  isLoading: boolean
  isError: boolean
}

export function AccountabilitiesTable({ search, status, data, isLoading, isError }: Props) {
  const router = useRouter()

  const columnFilters = useMemo(() => {
    return status === "all" ? [] : [{ id: "status", value: status }]
  }, [status])

  const memoColumns = useMemo(() => columns, [])

  const table = useReactTable({
    data,
    columns: memoColumns,
    globalFilterFn: "includesString",
    initialState: {
      pagination: { pageSize: 6 },
    },
    state: {
      globalFilter: search,
      columnFilters,
    },
    getCoreRowModel:      getCoreRowModel(),
    getFilteredRowModel:  getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const start =
    table.getFilteredRowModel().rows.length === 0
      ? 0
      : table.getState().pagination.pageIndex *
          table.getState().pagination.pageSize +
        1

  const end = Math.min(
    (table.getState().pagination.pageIndex + 1) *
      table.getState().pagination.pageSize,
    table.getFilteredRowModel().rows.length
  )

  return (
    <div className="rounded-lg border">
      <div className="overflow-x-auto">
        <Table className="w-full">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {/* ── Loading ── */}
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: columns.length }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-5 w-full rounded" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : isError ? (
              /* ── Erro ── */
              <TableRow>
                <TableCell colSpan={columns.length} className="h-64 text-center">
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
              /* ── Dados ── */
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer transition-colors hover:bg-muted/40"
                  onClick={() =>
                    router.push(`/app/accountability/${row.original.id}`)
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              /* ── Vazio ── */
              <TableRow>
                <TableCell colSpan={columns.length} className="h-64 text-center">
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
                      <FileText className="size-10 opacity-40" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Nenhuma prestação de contas</p>
                        <p className="text-xs">Clique em &quot;Novo Registro&quot; para criar a primeira</p>
                      </div>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between border-t px-4 py-3">
        <div className="text-sm text-muted-foreground">
          {isLoading
            ? "Carregando..."
            : `Mostrando ${start}–${end} de ${table.getFilteredRowModel().rows.length} registros`}
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
  )
}
