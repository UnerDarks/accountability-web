"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ChevronLeft,
  ChevronRight,
  FileSearch,
  ScrollText,
  Search,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AuditAction, AuditLogModel } from "@/modules/admin/model/AuditLogModel"
import { AuditFilters } from "@/modules/admin/services/admin-audit.service"
import { useAdminAuditQuery } from "@/modules/admin/hooks/queries/use-admin-audit-query"

// ─── Helpers ───────────────────────────────────────────────────────────────────

const ACTION_LABELS: Record<AuditAction, string> = {
  CREATE:          "Criação",
  UPDATE:          "Atualização",
  DELETE:          "Remoção",
  APPROVE:         "Aprovação",
  REJECT:          "Rejeição",
  ASSIGN_ROLE:     "Atrib. Role",
  REMOVE_ROLE:     "Rem. Role",
  CHANGE_ROLE:     "Mud. Role",
  CHANGE_PASSWORD: "Senha",
}

const ACTION_COLORS: Record<AuditAction, string> = {
  CREATE:          "border-green-500/40 bg-green-500/10 text-green-600",
  UPDATE:          "border-blue-500/40 bg-blue-500/10 text-blue-600",
  DELETE:          "border-red-500/40 bg-red-500/10 text-red-600",
  APPROVE:         "border-emerald-500/40 bg-emerald-500/10 text-emerald-600",
  REJECT:          "border-rose-500/40 bg-rose-500/10 text-rose-600",
  ASSIGN_ROLE:     "border-violet-500/40 bg-violet-500/10 text-violet-600",
  REMOVE_ROLE:     "border-orange-500/40 bg-orange-500/10 text-orange-600",
  CHANGE_ROLE:     "border-amber-500/40 bg-amber-500/10 text-amber-600",
  CHANGE_PASSWORD: "border-slate-500/40 bg-slate-500/10 text-slate-600",
}

const ENTITY_LABELS: Record<string, string> = {
  USER:           "Usuário",
  ROLE:           "Role",
  PERMISSION:     "Permissão",
  USER_ROLE:      "Usuário-Role",
  ACCESS_REQUEST: "Solicitação",
}

const ALL_ACTIONS: AuditAction[] = [
  "CREATE", "UPDATE", "DELETE", "APPROVE", "REJECT",
  "ASSIGN_ROLE", "REMOVE_ROLE", "CHANGE_ROLE", "CHANGE_PASSWORD",
]

const ALL_ENTITY_TYPES = ["USER", "ROLE", "PERMISSION", "USER_ROLE", "ACCESS_REQUEST"]

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso))
}

function ActionBadge({ action }: { action: AuditAction }) {
  return (
    <Badge variant="outline" className={cn("shrink-0 text-xs font-medium", ACTION_COLORS[action])}>
      {ACTION_LABELS[action]}
    </Badge>
  )
}

// ─── Row skeleton ──────────────────────────────────────────────────────────────

function RowSkeleton() {
  return (
    <tr className="border-b">
      <td className="px-4 py-3"><Skeleton className="h-3 w-32" /></td>
      <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
      <td className="px-4 py-3"><Skeleton className="h-3 w-20" /></td>
      <td className="px-4 py-3"><Skeleton className="h-3 w-full max-w-xs" /></td>
      <td className="px-4 py-3"><Skeleton className="h-3 w-28" /></td>
    </tr>
  )
}

// ─── Log row ───────────────────────────────────────────────────────────────────

function LogRow({ entry }: { entry: AuditLogModel }) {
  return (
    <tr className="border-b transition-colors hover:bg-muted/30">
      <td className="px-4 py-3 text-sm font-medium">{entry.actorUsername}</td>
      <td className="px-4 py-3">
        <ActionBadge action={entry.action} />
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {ENTITY_LABELS[entry.entityType] ?? entry.entityType}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground max-w-sm truncate">
        {entry.description}
      </td>
      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(entry.createdAt)}
      </td>
    </tr>
  )
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function AdminAuditPage() {
  const [page,       setPage]       = useState(0)
  const [search,     setSearch]     = useState("")
  const [action,     setAction]     = useState<AuditAction | "">("")
  const [entityType, setEntityType] = useState("")

  const filters: AuditFilters = {
    page,
    size: 20,
    action:     action || undefined,
    entityType: entityType || undefined,
    search:     search   || undefined,
  }

  const { data, isLoading, isFetching, isError } = useAdminAuditQuery(filters)

  const totalPages    = data?.totalPages    ?? 1
  const totalElements = data?.totalElements ?? 0
  const entries       = data?.content       ?? []

  const resetPage = useCallback(() => setPage(0), [])

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <ScrollText className="size-6 text-primary" />
          Auditoria
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Histórico de todas as ações administrativas realizadas no sistema.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-3">
        {/* Search */}
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por ator ou descrição…"
            className="pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); resetPage() }}
          />
        </div>

        {/* Action filter */}
        <Select value={action} onValueChange={(v) => { setAction(v as AuditAction | ""); resetPage() }}>
          <SelectTrigger className="w-[170px]">
            <SelectValue placeholder="Tipo de ação" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todas as ações</SelectItem>
            {ALL_ACTIONS.map((a) => (
              <SelectItem key={a} value={a}>{ACTION_LABELS[a]}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Entity type filter */}
        <Select value={entityType} onValueChange={(v) => { if (v !== null) { setEntityType(v); resetPage() } }}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Entidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todas</SelectItem>
            {ALL_ENTITY_TYPES.map((e) => (
              <SelectItem key={e} value={e}>{ENTITY_LABELS[e] ?? e}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary */}
      <p className="text-xs text-muted-foreground -mt-1">
        {isLoading
          ? "Carregando…"
          : `${totalElements} registro${totalElements !== 1 ? "s" : ""}`}
      </p>

      {/* Table */}
      <div className={cn("rounded-lg border bg-card overflow-x-auto shadow-sm", isFetching && "opacity-70 transition-opacity")}>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b bg-muted/40 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Ator</th>
              <th className="px-4 py-3">Ação</th>
              <th className="px-4 py-3">Entidade</th>
              <th className="px-4 py-3">Descrição</th>
              <th className="px-4 py-3">Data</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => <RowSkeleton key={i} />)
            ) : isError ? (
              <tr>
                <td colSpan={5} className="px-4 py-16 text-center text-sm text-destructive">
                  Erro ao carregar o log de auditoria.
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <FileSearch className="size-10 opacity-30" />
                    <p className="text-sm">Nenhum registro encontrado.</p>
                  </div>
                </td>
              </tr>
            ) : (
              entries.map((entry) => <LogRow key={entry.id} entry={entry} />)
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Página {page + 1} de {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              disabled={page === 0 || isFetching}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              disabled={page >= totalPages - 1 || isFetching}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
