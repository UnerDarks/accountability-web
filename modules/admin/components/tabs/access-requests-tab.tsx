"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Briefcase,
  Check,
  Clock,
  Inbox,
  Loader2,
  MailOpen,
  Search,
  Shield,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AccessRequestModel, AccessStatus } from "../../model/AccessRequestModel"
import { useAdminAccessRequestsQuery } from "../../hooks/queries/use-admin-access-query"
import { useApproveAccessMutation, useRejectAccessMutation } from "../../hooks/mutations/use-admin-access-mutations"
import { useAdminRolesQuery } from "../../hooks/queries/use-admin-roles-query"

// ─── Status helpers ────────────────────────────────────────────────────────────

const STATUS_TABS = [
  { value: "all",      label: "Todas"     },
  { value: "PENDING",  label: "Pendentes" },
  { value: "APPROVED", label: "Aprovadas" },
  { value: "REJECTED", label: "Rejeitadas" },
] as const
type StatusFilter = (typeof STATUS_TABS)[number]["value"]

function StatusBadge({ status }: { status: AccessStatus }) {
  if (status === "PENDING")
    return <Badge variant="outline" className="gap-1 border-amber-500/50 bg-amber-500/10 text-amber-600"><Clock className="size-3" />Pendente</Badge>
  if (status === "APPROVED")
    return <Badge variant="outline" className="gap-1 border-green-500/50 bg-green-500/10 text-green-600"><Check className="size-3" />Aprovada</Badge>
  return <Badge variant="outline" className="gap-1 border-red-500/50 bg-red-500/10 text-red-600"><X className="size-3" />Rejeitada</Badge>
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso))
}

// ─── Reject dialog ─────────────────────────────────────────────────────────────

const rejectSchema = z.object({
  reason: z.string().max(500).optional(),
})
type RejectForm = z.infer<typeof rejectSchema>

function RejectDialog({
  request,
  open,
  onOpenChange,
}: {
  request: AccessRequestModel
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const mutation = useRejectAccessMutation()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RejectForm>({
    resolver: zodResolver(rejectSchema),
  })

  function onSubmit(data: RejectForm) {
    mutation.mutate(
      { id: request.id, reason: data.reason || undefined },
      { onSuccess: () => { reset(); onOpenChange(false) } },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rejeitar solicitação</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Você está rejeitando o acesso de <strong>{request.username}</strong> ({request.email}).
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reason">Motivo (opcional)</Label>
            <Input
              id="reason"
              placeholder="Ex: Usuário não autorizado pela organização…"
              {...register("reason")}
            />
            {errors.reason && (
              <p className="text-xs text-destructive">{errors.reason.message}</p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending} className="gap-1.5">
              {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
              Rejeitar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Approve dialog ────────────────────────────────────────────────────────────

function ApproveDialog({
  request,
  open,
  onOpenChange,
}: {
  request: AccessRequestModel
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const mutation = useApproveAccessMutation()
  const { data: roles = [] } = useAdminRolesQuery()
  const [selectedRoleId, setSelectedRoleId] = useState<string>("")

  function handleApprove() {
    mutation.mutate(
      { id: request.id, roleId: selectedRoleId || undefined },
      { onSuccess: () => { setSelectedRoleId(""); onOpenChange(false) } },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Aprovar solicitação</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            O usuário <strong>{request.username}</strong> ({request.email}) receberá um
            e-mail para configurar seu acesso.
          </p>

          {request.requestedRole && (
            <div className="flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <Briefcase className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="text-muted-foreground">Cargo solicitado:</span>
              <span className="font-medium">{request.requestedRole}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label className="flex items-center gap-1.5">
              <Shield className="size-3.5" />
              Atribuir role (opcional)
            </Label>
            <Select value={selectedRoleId} onValueChange={(v) => v !== null && setSelectedRoleId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma role…" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                    {r.description && (
                      <span className="ml-1.5 text-xs text-muted-foreground">— {r.description}</span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Deixe em branco para criar o usuário sem role específica.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleApprove}
            disabled={mutation.isPending}
            className="gap-1.5 bg-green-600 hover:bg-green-700"
          >
            {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
            Aprovar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Request card ──────────────────────────────────────────────────────────────

function RequestCard({ request }: { request: AccessRequestModel }) {
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen,  setRejectOpen]  = useState(false)

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-medium">{request.username}</p>
            <StatusBadge status={request.status} />
          </div>
          <p className="truncate text-sm text-muted-foreground">{request.email}</p>
          {request.requestedRole && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Briefcase className="size-3" />
              {request.requestedRole}
            </p>
          )}
          <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(request.createdAt)}</p>
        </div>

        {/* Actions — only for PENDING */}
        {request.status === "PENDING" && (
          <div className="flex shrink-0 gap-2">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-green-500/50 text-green-600 hover:bg-green-500/10 hover:text-green-700"
              onClick={() => setApproveOpen(true)}
            >
              <Check className="size-3.5" />
              Aprovar
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-red-500/50 text-red-600 hover:bg-red-500/10 hover:text-red-700"
              onClick={() => setRejectOpen(true)}
            >
              <X className="size-3.5" />
              Rejeitar
            </Button>
          </div>
        )}
      </div>

      {request.reason && (
        <p className="rounded-md border border-dashed bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Motivo: </span>
          {request.reason}
        </p>
      )}

      <ApproveDialog request={request} open={approveOpen} onOpenChange={setApproveOpen} />
      <RejectDialog  request={request} open={rejectOpen}  onOpenChange={setRejectOpen} />
    </div>
  )
}

// ─── Loading skeleton ──────────────────────────────────────────────────────────

function RequestSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-56" />
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-24 rounded-md" />
          <Skeleton className="h-8 w-24 rounded-md" />
        </div>
      </div>
    </div>
  )
}

// ─── Tab ───────────────────────────────────────────────────────────────────────

export function AccessRequestsTab() {
  const { data: requests = [], isLoading, isError } = useAdminAccessRequestsQuery()

  const [search,       setSearch]       = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")

  const counts: Record<StatusFilter, number> = {
    all:      requests.length,
    PENDING:  requests.filter((r) => r.status === "PENDING").length,
    APPROVED: requests.filter((r) => r.status === "APPROVED").length,
    REJECTED: requests.filter((r) => r.status === "REJECTED").length,
  }

  const filtered = requests.filter((r) => {
    const matchesStatus = statusFilter === "all" || r.status === statusFilter
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      r.username.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      (r.reason ?? "").toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, e-mail ou motivo…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Status filter */}
        <div className="flex gap-0.5 rounded-lg border bg-muted/40 p-0.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                statusFilter === tab.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                  statusFilter === tab.value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                )}
              >
                {counts[tab.value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Summary */}
      <p className="text-xs text-muted-foreground -mt-1">
        {isLoading
          ? "Carregando…"
          : `${filtered.length} solicitaç${filtered.length !== 1 ? "ões" : "ão"} — ${counts.PENDING} pendente${counts.PENDING !== 1 ? "s" : ""}`}
      </p>

      {/* List */}
      {isError ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center">
          <MailOpen className="size-8 text-destructive/50" />
          <p className="text-sm text-destructive">Erro ao carregar solicitações.</p>
        </div>
      ) : isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => <RequestSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-12 text-center">
          <Inbox className="size-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            {search || statusFilter !== "all"
              ? "Nenhuma solicitação encontrada para esse filtro."
              : "Nenhuma solicitação de acesso registrada."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((r) => <RequestCard key={r.id} request={r} />)}
        </div>
      )}
    </div>
  )
}
