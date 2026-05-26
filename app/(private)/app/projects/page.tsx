"use client"

import { useState } from "react"
import { useProjectsQuery, useCreateProjectMutation, useUpdateProjectMutation, useDeleteProjectMutation } from "@/modules/projects/hooks/use-projects"
import { ProjectModel, ProjectStatus } from "@/modules/projects/model/ProjectModel"
import { CreateProjectPayload } from "@/modules/projects/services/project.service"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  FolderKanban, Plus, Search, MoreVertical, Pencil,
  Trash2, User, Mail, CalendarDays, DollarSign,
  CheckCircle2, CircleDot, PauseCircle, XCircle, Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_META: Record<ProjectStatus, { label: string; color: string; icon: React.ElementType; dot: string }> = {
  PLANNING:  { label: "Planejamento", color: "border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400",    icon: CircleDot,    dot: "bg-blue-500" },
  ACTIVE:    { label: "Ativo",        color: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400", icon: CheckCircle2, dot: "bg-emerald-500" },
  ON_HOLD:   { label: "Em espera",    color: "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400",   icon: PauseCircle,  dot: "bg-amber-500" },
  COMPLETED: { label: "Concluído",    color: "border-violet-200 bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400", icon: CheckCircle2, dot: "bg-violet-500" },
  CANCELLED: { label: "Cancelado",    color: "border-gray-200 bg-gray-50 text-gray-500 dark:bg-gray-800/30 dark:text-gray-400",    icon: XCircle,      dot: "bg-gray-400" },
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "PLANNING",  label: "Planejamento" },
  { value: "ACTIVE",    label: "Ativo" },
  { value: "ON_HOLD",   label: "Em espera" },
  { value: "COMPLETED", label: "Concluído" },
  { value: "CANCELLED", label: "Cancelado" },
]

// ─── Form ─────────────────────────────────────────────────────────────────────

type FormState = {
  name: string
  description: string
  status: ProjectStatus
  responsibleName: string
  responsibleEmail: string
  startDate: string
  endDate: string
  budget: string
}

const EMPTY_FORM: FormState = {
  name: "", description: "", status: "PLANNING",
  responsibleName: "", responsibleEmail: "",
  startDate: "", endDate: "", budget: "",
}

function toPayload(f: FormState): CreateProjectPayload {
  return {
    name:             f.name.trim(),
    description:      f.description.trim() || undefined,
    status:           f.status,
    responsibleName:  f.responsibleName.trim() || undefined,
    responsibleEmail: f.responsibleEmail.trim() || undefined,
    startDate:        f.startDate || undefined,
    endDate:          f.endDate || undefined,
    budget:           f.budget ? parseFloat(f.budget) : undefined,
  }
}

function ProjectFormDialog({
  open, onOpenChange, project,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  project?: ProjectModel | null
}) {
  const isEdit = !!project
  const [form, setForm] = useState<FormState>(() => project
    ? {
        name:             project.name,
        description:      project.description ?? "",
        status:           project.status,
        responsibleName:  project.responsibleName ?? "",
        responsibleEmail: project.responsibleEmail ?? "",
        startDate:        project.startDate ?? "",
        endDate:          project.endDate ?? "",
        budget:           project.budget != null ? String(project.budget) : "",
      }
    : EMPTY_FORM
  )

  const createMutation = useCreateProjectMutation(() => onOpenChange(false))
  const updateMutation = useUpdateProjectMutation(() => onOpenChange(false))
  const isPending = createMutation.isPending || updateMutation.isPending
  const isValid   = form.name.trim().length >= 2

  function set(key: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit() {
    if (!isValid) return
    const payload = toPayload(form)
    if (isEdit && project) {
      updateMutation.mutate({ id: project.id, payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
            <FolderKanban className="size-4 text-primary" />
            {isEdit ? "Editar projeto" : "Novo projeto"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Nome + Status */}
          <div className="grid grid-cols-[1fr_160px] gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Nome <span className="text-destructive">*</span></label>
              <Input
                placeholder="Nome do projeto"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                maxLength={150}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Status</label>
              <Select value={form.status} onValueChange={(v) => v !== null && set("status", v)}>
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Descrição */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Descrição</label>
            <Textarea
              placeholder="Objetivo e escopo do projeto..."
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              className="resize-none text-sm"
              maxLength={500}
            />
          </div>

          {/* Responsável */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Responsável</label>
              <div className="relative">
                <User className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-8 text-sm"
                  placeholder="Nome do responsável"
                  value={form.responsibleName}
                  onChange={(e) => set("responsibleName", e.target.value)}
                  maxLength={150}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">E-mail do responsável</label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-8 text-sm"
                  type="email"
                  placeholder="email@empresa.com"
                  value={form.responsibleEmail}
                  onChange={(e) => set("responsibleEmail", e.target.value)}
                  maxLength={150}
                />
              </div>
            </div>
          </div>

          {/* Datas + Orçamento */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Início</label>
              <div className="relative">
                <CalendarDays className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-8 text-sm"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => set("startDate", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Encerramento</label>
              <div className="relative">
                <CalendarDays className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-8 text-sm"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => set("endDate", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Orçamento (R$)</label>
              <div className="relative">
                <DollarSign className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-8 text-sm"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0,00"
                  value={form.budget}
                  onChange={(e) => set("budget", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid || isPending} className="gap-2">
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {isEdit ? "Salvar alterações" : "Criar projeto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Project Card ─────────────────────────────────────────────────────────────

function ProjectCard({
  project, onEdit, onDelete,
}: {
  project: ProjectModel
  onEdit: (p: ProjectModel) => void
  onDelete: (id: string) => void
}) {
  const meta = STATUS_META[project.status]
  const Icon = meta.icon

  return (
    <div className="group flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5">
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <FolderKanban className="size-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-tight truncate">{project.name}</p>
            <p className="text-[11px] text-muted-foreground font-mono">{project.code}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Badge
            variant="outline"
            className={cn("text-[10px] gap-1 px-1.5 py-0 h-5", meta.color)}
          >
            <span className={cn("size-1.5 rounded-full shrink-0", meta.dot)} />
            {meta.label}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-7 opacity-0 group-hover:opacity-100 transition-opacity" />}>
              <MoreVertical className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => onEdit(project)} className="gap-2 text-sm">
                <Pencil className="size-3.5" /> Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(project.id)}
                className="gap-2 text-sm text-destructive focus:text-destructive"
              >
                <Trash2 className="size-3.5" /> Remover
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Description */}
      {project.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {project.description}
        </p>
      )}

      {/* Meta info */}
      <div className="mt-auto space-y-1.5 pt-1 border-t border-border/50">
        {project.responsibleName && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <User className="size-3 shrink-0" />
            <span className="truncate">{project.responsibleName}</span>
          </div>
        )}
        {(project.startDate || project.endDate) && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <CalendarDays className="size-3 shrink-0" />
            <span>
              {project.startDate
                ? format(new Date(project.startDate), "dd/MM/yyyy", { locale: ptBR })
                : "—"}
              {" → "}
              {project.endDate
                ? format(new Date(project.endDate), "dd/MM/yyyy", { locale: ptBR })
                : "—"}
            </span>
          </div>
        )}
        {project.budget != null && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <DollarSign className="size-3 shrink-0" />
            <span>
              {project.budget.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const ALL_STATUSES: (ProjectStatus | "ALL")[] = ["ALL", "PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED"]
const FILTER_LABELS: Record<string, string> = {
  ALL: "Todos", PLANNING: "Planejamento", ACTIVE: "Ativos",
  ON_HOLD: "Em espera", COMPLETED: "Concluídos", CANCELLED: "Cancelados",
}

export default function ProjectsPage() {
  const { data: projects = [], isLoading } = useProjectsQuery()
  const deleteMutation = useDeleteProjectMutation()

  const [search,       setSearch]       = useState("")
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "ALL">("ALL")
  const [createOpen,   setCreateOpen]   = useState(false)
  const [editTarget,   setEditTarget]   = useState<ProjectModel | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  // Stats
  const total     = projects.length
  const active    = projects.filter((p) => p.status === "ACTIVE").length
  const planning  = projects.filter((p) => p.status === "PLANNING").length
  const completed = projects.filter((p) => p.status === "COMPLETED").length

  // Filtered list
  const filtered = projects.filter((p) => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        (p.responsibleName?.toLowerCase().includes(q) ?? false)
      )
    }
    return true
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <FolderKanban className="size-5 text-primary" />
            Projetos
          </h1>
          <p className="text-sm text-muted-foreground">
            Gerencie projetos e vincule-os às prestações de contas.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} size="sm" className="gap-2 shrink-0">
          <Plus className="size-4" />
          Novo projeto
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total",       value: total,     dot: "bg-primary" },
          { label: "Ativos",      value: active,    dot: "bg-emerald-500" },
          { label: "Planejados",  value: planning,  dot: "bg-blue-500" },
          { label: "Concluídos",  value: completed, dot: "bg-violet-500" },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3.5 shadow-sm">
            <span className={cn("size-2.5 rounded-full shrink-0", s.dot)} />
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

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Status pills */}
        <div className="flex gap-0.5 rounded-xl border bg-muted/40 p-1">
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                statusFilter === s
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {FILTER_LABELS[s]}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8 h-8 text-xs"
            placeholder="Buscar projeto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span className="text-xs text-muted-foreground shrink-0">
          {isLoading ? "..." : `${filtered.length} projeto${filtered.length !== 1 ? "s" : ""}`}
        </span>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center text-muted-foreground">
          <FolderKanban className="size-10 opacity-20" />
          <div>
            <p className="text-sm font-medium">
              {projects.length === 0 ? "Nenhum projeto cadastrado" : "Nenhum projeto encontrado"}
            </p>
            <p className="text-xs mt-0.5">
              {projects.length === 0
                ? "Crie o primeiro projeto para começar."
                : "Ajuste os filtros ou a busca."}
            </p>
          </div>
          {projects.length === 0 && (
            <Button size="sm" variant="outline" onClick={() => setCreateOpen(true)} className="gap-2 mt-1">
              <Plus className="size-4" /> Criar projeto
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
      <ProjectFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {editTarget && (
        <ProjectFormDialog
          open
          onOpenChange={(v) => { if (!v) setEditTarget(null) }}
          project={editTarget}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(v) => { if (!v) setDeleteTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover projeto</AlertDialogTitle>
            <AlertDialogDescription>
              O projeto será removido permanentemente. Prestações vinculadas não serão afetadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => {
                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget, { onSuccess: () => setDeleteTarget(null) })
                }
              }}
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
