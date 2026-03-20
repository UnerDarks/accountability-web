"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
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
import { CategoryDialog } from "@/modules/categories/components/dialog/category-dialog"
import {
  useCategoriesQuery,
  useDeleteCategoryMutation,
} from "@/modules/categories/hooks/use-category-queries"
import { CategoryRecord } from "@/modules/categories/services/category.service"
import {
  Plus,
  Search,
  Tags,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

/* ── color avatar ─────────────────────────────────────────────── */

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
  "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300",
  "bg-pink-100 text-pink-700 dark:bg-pink-950/50 dark:text-pink-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300",
]

function avatarColor(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

type FilterValue = "all" | "active" | "inactive"

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "all",      label: "Todas" },
  { value: "active",   label: "Ativas" },
  { value: "inactive", label: "Inativas" },
]

/* ── page ─────────────────────────────────────────────────────── */

export default function CategoriesPage() {
  const [dialogOpen, setDialogOpen]       = useState(false)
  const [editing, setEditing]             = useState<CategoryRecord | null>(null)
  const [deletingId, setDeletingId]       = useState<string | null>(null)
  const [search, setSearch]               = useState("")
  const [filter, setFilter]               = useState<FilterValue>("all")

  const { data: categories, isLoading } = useCategoriesQuery()
  const deleteMutation = useDeleteCategoryMutation()

  const stats = useMemo(() => {
    if (!categories) return { total: 0, active: 0, inactive: 0 }
    return {
      total:    categories.length,
      active:   categories.filter((c) => c.isActive).length,
      inactive: categories.filter((c) => !c.isActive).length,
    }
  }, [categories])

  const displayed = useMemo(() => {
    let list = categories ?? []
    if (filter === "active")   list = list.filter((c) => c.isActive)
    if (filter === "inactive") list = list.filter((c) => !c.isActive)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (c) => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q),
      )
    }
    return list.sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1
      return a.name.localeCompare(b.name, "pt-BR")
    })
  }, [categories, filter, search])

  function openCreate() {
    setEditing(null)
    setDialogOpen(true)
  }

  function openEdit(cat: CategoryRecord) {
    setEditing(cat)
    setDialogOpen(true)
  }

  function confirmDelete(id: string) {
    setDeletingId(id)
  }

  function handleDelete() {
    if (!deletingId) return
    deleteMutation.mutate(deletingId, {
      onSuccess: () => setDeletingId(null),
    })
  }

  const deletingCategory = categories?.find((c) => c.id === deletingId)

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Categorias</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie as categorias utilizadas para classificar as despesas.
          </p>
        </div>
        <Button size="sm" className="gap-2" onClick={openCreate}>
          <Plus className="size-4" />
          Nova Categoria
        </Button>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total",    value: stats.total,    icon: Tags,         bg: "bg-primary/10",                      text: "text-primary" },
          { label: "Ativas",   value: stats.active,   icon: CheckCircle2, bg: "bg-emerald-100 dark:bg-emerald-950/40", text: "text-emerald-600" },
          { label: "Inativas", value: stats.inactive, icon: XCircle,      bg: "bg-gray-100 dark:bg-gray-800/40",      text: "text-gray-500" },
        ].map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm"
          >
            <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", s.bg)}>
              <s.icon size={14} className={s.text} />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
              {isLoading
                ? <Skeleton className="mt-1 h-6 w-8" />
                : <p className="text-xl font-semibold leading-tight">{s.value}</p>
              }
            </div>
          </div>
        ))}
      </div>

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>

        <div className="flex gap-1 rounded-xl border border-border bg-muted/30 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                filter === f.value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        {/* Header */}
        <div className="hidden grid-cols-[40px_2fr_2fr_100px_140px_88px] gap-4 border-b border-border bg-muted/30 px-5 py-2.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:grid">
          <span />
          <span>Nome</span>
          <span>Descrição</span>
          <span>Status</span>
          <span>Criado em</span>
          <span />
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="divide-y divide-border">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="grid grid-cols-[40px_2fr_2fr_100px_140px_88px] gap-4 px-5 py-4">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-7 w-16 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Rows */}
        {!isLoading && displayed.length > 0 && (
          <div className="divide-y divide-border">
            {displayed.map((cat) => (
              <div
                key={cat.id}
                className={cn(
                  "grid grid-cols-1 gap-3 px-5 py-3.5 sm:grid-cols-[40px_2fr_2fr_100px_140px_88px] sm:items-center sm:gap-4",
                  !cat.isActive && "opacity-60",
                )}
              >
                {/* Avatar */}
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                    avatarColor(cat.name),
                  )}
                >
                  {cat.name.charAt(0).toUpperCase()}
                </div>

                {/* Name */}
                <div>
                  <p className={cn("text-sm font-medium", !cat.isActive && "line-through decoration-gray-400")}>
                    {cat.name}
                  </p>
                </div>

                {/* Description */}
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {cat.description ?? <span className="italic opacity-50">Sem descrição</span>}
                </p>

                {/* Status */}
                <span
                  className={cn(
                    "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
                    cat.isActive
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                      : "border-gray-200 bg-gray-50 text-gray-500 dark:bg-gray-800/30",
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", cat.isActive ? "bg-emerald-500" : "bg-gray-400")} />
                  {cat.isActive ? "Ativa" : "Inativa"}
                </span>

                {/* Date */}
                <span className="text-xs text-muted-foreground">
                  {format(new Date(cat.createdAt), "dd MMM yyyy", { locale: ptBR })}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={() => openEdit(cat)}
                    title="Editar"
                  >
                    <Pencil size={13} />
                  </Button>
                  {cat.isActive && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => confirmDelete(cat.id)}
                      title="Desativar"
                    >
                      <Trash2 size={13} />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoading && displayed.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted">
              <Tags size={20} className="text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">
                {search || filter !== "all" ? "Nenhuma categoria encontrada" : "Nenhuma categoria cadastrada"}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {search || filter !== "all"
                  ? "Tente ajustar os filtros ou a busca."
                  : "Crie a primeira categoria para começar a classificar despesas."}
              </p>
            </div>
            {!search && filter === "all" && (
              <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={openCreate}>
                <Plus size={13} />
                Criar primeira categoria
              </Button>
            )}
          </div>
        )}
      </div>

      {/* ── Dialogs ── */}
      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />

      <AlertDialog open={!!deletingId} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desativar categoria?</AlertDialogTitle>
            <AlertDialogDescription>
              A categoria <strong>"{deletingCategory?.name}"</strong> será desativada e não poderá
              ser usada em novas despesas. Esta ação pode ser revertida editando a categoria.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Desativando..." : "Desativar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
