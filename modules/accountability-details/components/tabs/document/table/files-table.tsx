"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { FolderRecord } from "@/modules/accountability-details/hooks/use-documents"
import { FileRecord } from "@/modules/accountability-details/types/Files"
import {
  ChevronRight,
  Folder,
  FolderOpen,
  FolderPlus,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react"
import { useMemo, useState } from "react"

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"

export type BreadcrumbItem = { id: string; label: string }

interface Props {
  breadcrumb: BreadcrumbItem[]
  onBreadcrumbClick: (id: string) => void
  data: FileRecord[]
  columns: ColumnDef<FileRecord>[]
  isLoading?: boolean
  subfolders?: FolderRecord[]
  getFolderCount?: (folderId: string) => number
  onSubfolderClick?: (id: string) => void
  onDeleteSubfolder?: (folderId: string) => void
  onNewFile?: () => void
  onAddSubfolder?: () => void
}

export function FilesTable({
  breadcrumb,
  onBreadcrumbClick,
  data,
  columns,
  isLoading = false,
  subfolders = [],
  getFolderCount,
  onSubfolderClick,
  onDeleteSubfolder,
  onNewFile,
  onAddSubfolder,
}: Props) {
  const [search, setSearch] = useState("")
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const filteredData = useMemo(
    () =>
      search
        ? data.filter((f) =>
            f.name.toLowerCase().includes(search.toLowerCase())
          )
        : data,
    [data, search]
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const isEmpty =
    !isLoading &&
    subfolders.length === 0 &&
    filteredData.length === 0

  const totalItems = subfolders.length + data.length
  const confirmFolder = confirmDeleteId
    ? subfolders.find((f) => f.id === confirmDeleteId)
    : null

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-2.5">
        {/* Breadcrumb */}
        <nav className="flex min-w-0 items-center gap-1 text-sm">
          {breadcrumb.map((item, index) => {
            const isLast = index === breadcrumb.length - 1
            return (
              <span key={item.id} className="flex shrink-0 items-center gap-1">
                {index > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                )}
                {isLast ? (
                  <span className="font-semibold text-foreground">
                    {item.label}
                  </span>
                ) : (
                  <button
                    onClick={() => onBreadcrumbClick(item.id)}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </button>
                )}
              </span>
            )
          })}

          {!isLoading && (
            <span className="ml-1.5 shrink-0 rounded-full bg-muted px-1.5 py-px text-[10px] text-muted-foreground">
              {totalItems}
            </span>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {/* File search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Buscar arquivo..."
              className="h-7 w-40 pl-7 text-xs bg-muted/40 border-transparent focus-visible:border-input focus-visible:bg-background"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Button size="sm" variant="outline" className="h-7 gap-1.5 text-xs" onClick={onAddSubfolder}>
            <FolderPlus className="h-3.5 w-3.5" />
            Pasta
          </Button>

          <Button size="sm" className="h-7 gap-1.5 text-xs" onClick={onNewFile}>
            <Upload className="h-3.5 w-3.5" />
            Upload
          </Button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-auto">
        <Table className="table-fixed">
          <TableHeader className="sticky top-0 z-10 bg-muted/80 backdrop-blur-sm">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-border">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={{ width: header.column.getSize() }}
                    className="h-8 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase py-0"
                  >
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
            {/* Subfolder rows */}
            {!search &&
              subfolders.map((sub) => (
                <TableRow
                  key={sub.id}
                  className="group cursor-pointer border-b border-border/50 transition-colors hover:bg-muted/40"
                  onClick={() => onSubfolderClick?.(sub.id)}
                >
                  <TableCell colSpan={columns.length} className="py-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-50 text-amber-500 transition-colors group-hover:bg-amber-100">
                        <Folder className="h-4 w-4" />
                      </div>

                      <span className="flex-1 text-[13px] font-medium text-foreground">
                        {sub.label}
                      </span>

                      <span className="text-[11px] text-muted-foreground">
                        {getFolderCount?.(sub.id) ?? 0}{" "}
                        {(getFolderCount?.(sub.id) ?? 0) === 1
                          ? "arquivo"
                          : "arquivos"}
                      </span>

                      {onDeleteSubfolder && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                          onClick={(e) => {
                            e.stopPropagation()
                            setConfirmDeleteId(sub.id)
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}

            {/* File rows */}
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className="group border-b border-border/50 transition-colors hover:bg-muted/30"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    style={{ width: cell.column.getSize() }}
                    className="py-2"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}

            {/* Skeleton loading */}
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={`skeleton-${i}`} className="border-b border-border/50">
                  <TableCell colSpan={columns.length} className="py-2">
                    <div className="flex items-center gap-3">
                      <div className="h-5 w-5 animate-pulse rounded bg-muted" />
                      <div
                        className="h-4 animate-pulse rounded bg-muted"
                        style={{ width: `${40 + (i % 3) * 15}%` }}
                      />
                      <div className="ml-auto h-4 w-16 animate-pulse rounded bg-muted" />
                      <div className="h-4 w-12 animate-pulse rounded bg-muted" />
                      <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}

            {/* Empty state */}
            {isEmpty && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length}>
                  <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                      <FolderOpen className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Pasta vazia
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Faça upload de documentos ou adicione subpastas
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 gap-1.5 text-xs"
                        onClick={onAddSubfolder}
                      >
                        <FolderPlus className="h-3.5 w-3.5" />
                        Nova pasta
                      </Button>
                      <Button
                        size="sm"
                        className="h-7 gap-1.5 text-xs"
                        onClick={onNewFile}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Upload
                      </Button>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            )}

            {/* No search results */}
            {!isLoading && search && filteredData.length === 0 && data.length > 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length}>
                  <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Nenhum arquivo corresponde a{" "}
                      <strong className="text-foreground">"{search}"</strong>
                    </p>
                    <button
                      className="text-xs text-primary hover:underline"
                      onClick={() => setSearch("")}
                    >
                      Limpar busca
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={!!confirmDeleteId}
        onOpenChange={(open) => !open && setConfirmDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir pasta</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a pasta{" "}
              <strong>"{confirmFolder?.label}"</strong>? Os documentos dentro
              dela também serão removidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                if (confirmDeleteId) onDeleteSubfolder?.(confirmDeleteId)
                setConfirmDeleteId(null)
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
