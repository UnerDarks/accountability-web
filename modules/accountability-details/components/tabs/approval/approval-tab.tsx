"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  useWorkflowQuery,
  useApproveStepMutation,
  useRejectStepMutation,
} from "../../../hooks/queries/use-workflow-query"
import {
  StepExecutionResponse,
  StepExecutionStatus,
  WorkflowInstanceStatus,
} from "../../../services/workflow.service"
import { AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Lock,
  AlertTriangle,
  GitBranch,
} from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { useStartApprovalMutation } from "../../../hooks/queries/use-workflow-query"
import { SelectApproversDialog } from "../../dialog/select-approvers/select-approvers-dialog"

// ─── helpers ────────────────────────────────────────────────────────────────

const ROLE_LABEL: Record<string, string> = {
  MANAGER: "Gerente",
  FINANCE_DIRECTOR: "Diretor Financeiro",
  DIRECT: "Aprovador",
}

const INSTANCE_STATUS_LABEL: Record<WorkflowInstanceStatus, string> = {
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
  REJECTED: "Rejeitado",
}

function stepIcon(status: StepExecutionStatus, isCurrent: boolean) {
  if (status === "APPROVED") return <CheckCircle2 className="h-5 w-5 text-green-500" />
  if (status === "REJECTED") return <XCircle className="h-5 w-5 text-red-500" />
  if (status === "SKIPPED")  return <GitBranch className="h-5 w-5 text-gray-400" />
  if (isCurrent)             return <Clock className="h-5 w-5 text-amber-500 animate-pulse" />
  return <Clock className="h-5 w-5 text-muted-foreground/40" />
}

function stepBadge(status: StepExecutionStatus) {
  const map: Record<StepExecutionStatus, { label: string; className: string }> = {
    PENDING:  { label: "Aguardando", className: "border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/30" },
    APPROVED: { label: "Aprovado",   className: "border-green-400 bg-green-50 text-green-700 dark:bg-green-950/30" },
    REJECTED: { label: "Rejeitado",  className: "border-red-400 bg-red-50 text-red-700 dark:bg-red-950/30" },
    SKIPPED:  { label: "Ignorado",   className: "border-gray-300 bg-gray-50 text-gray-500" },
  }
  const { label, className } = map[status]
  return <Badge variant="outline" className={cn("text-[11px] font-medium", className)}>{label}</Badge>
}

function formatTs(ts: string | null) {
  if (!ts) return null
  try {
    return format(new Date(ts), "dd MMM yyyy 'às' HH:mm", { locale: ptBR })
  } catch {
    return null
  }
}

// ─── Approve dialog ──────────────────────────────────────────────────────────

function ApproveDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: (password: string, comment: string) => void
  isPending: boolean
}) {
  const [password, setPassword] = useState("")
  const [comment, setComment]   = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!password.trim()) return
    onConfirm(password, comment)
  }

  function handleClose(v: boolean) {
    if (!v) { setPassword(""); setComment("") }
    onOpenChange(v)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-green-600" />
            Confirmar Aprovação
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <p className="text-sm text-muted-foreground">
            Sua assinatura digital será gerada. Insira sua senha para confirmar.
          </p>

          <div className="space-y-1.5">
            <Label htmlFor="signing-password">Senha de confirmação</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="signing-password"
                type="password"
                placeholder="Sua senha de acesso"
                className="pl-9"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="approve-comment">
              Comentário <span className="text-muted-foreground text-xs">(opcional)</span>
            </Label>
            <Textarea
              id="approve-comment"
              placeholder="Observações sobre a aprovação..."
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => handleClose(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              className="gap-2 bg-green-600 hover:bg-green-700"
              disabled={!password.trim() || isPending}
            >
              <ShieldCheck className="h-4 w-4" />
              {isPending ? "Aprovando…" : "Aprovar e Assinar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Reject dialog ───────────────────────────────────────────────────────────

function RejectDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: (comment: string) => void
  isPending: boolean
}) {
  const [comment, setComment] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!comment.trim()) return
    onConfirm(comment)
  }

  function handleClose(v: boolean) {
    if (!v) setComment("")
    onOpenChange(v)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Rejeitar Prestação
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <p className="text-sm text-muted-foreground">
            Esta ação rejeitará a prestação de contas. Informe o motivo da rejeição.
          </p>

          <div className="space-y-1.5">
            <Label htmlFor="reject-comment">
              Motivo da rejeição <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="reject-comment"
              placeholder="Descreva o motivo da rejeição..."
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">{comment.length}/500 caracteres</p>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => handleClose(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="destructive"
              className="gap-2"
              disabled={!comment.trim() || isPending}
            >
              <XCircle className="h-4 w-4" />
              {isPending ? "Rejeitando…" : "Confirmar Rejeição"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Step card ───────────────────────────────────────────────────────────────

function StepCard({
  execution,
  isCurrent,
  isLast,
  onApprove,
  onReject,
}: {
  execution: StepExecutionResponse
  isCurrent: boolean
  isLast: boolean
  onApprove: () => void
  onReject: () => void
}) {
  const canAct = isCurrent && execution.status === "PENDING"
  const executedAt = formatTs(execution.executedAt)

  return (
    <div className="flex gap-4">
      {/* Left — connector line + icon */}
      <div className="flex flex-col items-center">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2",
            execution.status === "APPROVED" && "border-green-200 bg-green-50 dark:bg-green-950/20",
            execution.status === "REJECTED" && "border-red-200 bg-red-50 dark:bg-red-950/20",
            execution.status === "PENDING" && isCurrent && "border-amber-200 bg-amber-50 dark:bg-amber-950/20",
            execution.status === "PENDING" && !isCurrent && "border-muted bg-muted/40",
            execution.status === "SKIPPED" && "border-muted bg-muted/40",
          )}
        >
          {stepIcon(execution.status, isCurrent)}
        </div>
        {!isLast && (
          <div
            className={cn(
              "mt-1 w-px flex-1",
              execution.status === "APPROVED" ? "bg-green-200" : "bg-border"
            )}
          />
        )}
      </div>

      {/* Right — content */}
      <div className={cn("mb-8 flex-1 space-y-3 pb-2", isLast && "mb-0")}>
        <div className="flex flex-wrap items-center gap-2 pt-1.5">
          <span className="text-sm font-semibold">{execution.stepName}</span>
          <span className="text-xs text-muted-foreground">·</span>
          <span className="text-xs text-muted-foreground">
            {ROLE_LABEL[execution.approverRole] ?? execution.approverRole}
          </span>
          {stepBadge(execution.status)}
        </div>

        {/* Approved / rejected info */}
        {execution.status !== "PENDING" && (
          <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-2 text-sm">
            {executedAt && (
              <p className="text-xs text-muted-foreground">{executedAt}</p>
            )}
            {execution.comment && (
              <p className="text-sm text-foreground">"{execution.comment}"</p>
            )}
            {execution.signature && (
              <div className="flex items-center gap-2 pt-1">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-green-500" />
                <span className="font-mono text-[10px] text-muted-foreground break-all">
                  {execution.signature}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Current pending — awaiting message */}
        {isCurrent && execution.status === "PENDING" && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 p-3">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Aguardando assinatura do aprovador responsável.
            </p>
          </div>
        )}

        {/* Action buttons */}
        {canAct && (
          <div className="flex items-center gap-2 pt-1">
            <Button
              size="sm"
              className="gap-1.5 bg-green-600 hover:bg-green-700 text-white"
              onClick={onApprove}
            >
              <CheckCircle2 className="h-4 w-4" />
              Aprovar
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={onReject}
            >
              <XCircle className="h-4 w-4" />
              Rejeitar
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Empty / info states ─────────────────────────────────────────────────────

function WorkflowNotStarted({ status }: { status: AccountabilityStatus }) {
  const inReview = ["SUBMITTED", "UNDER_REVIEW", "ADJUSTMENT_REQUESTED", "RESUBMITTED"].includes(status)

  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <ShieldCheck className="h-6 w-6 text-muted-foreground" />
      </div>
      <div>
        <p className="font-medium text-sm">Fluxo de aprovação não iniciado</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          {inReview
            ? "A prestação está em revisão. O fluxo de aprovação será iniciado após a revisão ser concluída."
            : "A prestação precisa ser enviada para revisão antes de iniciar o fluxo de aprovação."}
        </p>
      </div>
    </div>
  )
}

// ─── Main component ──────────────────────────────────────────────────────────

interface Props {
  accountabilityId: string
  status: AccountabilityStatus
  responsibleName?: string
}

export function ApprovalTab({ accountabilityId, status, responsibleName }: Props) {
  const workflowEnabled = ["READY_FOR_APPROVAL", "APPROVED", "REJECTED"].includes(status)
  const canStartApproval = status === "READY_FOR_APPROVAL"

  const { data: instance, isLoading, isError } = useWorkflowQuery(accountabilityId, workflowEnabled)

  const approveMutation     = useApproveStepMutation(accountabilityId)
  const rejectMutation      = useRejectStepMutation(accountabilityId)
  const startApprovalMutation = useStartApprovalMutation(accountabilityId)

  const [approveTarget,   setApproveTarget]   = useState<StepExecutionResponse | null>(null)
  const [rejectTarget,    setRejectTarget]     = useState<StepExecutionResponse | null>(null)
  const [selectApprovers, setSelectApprovers] = useState(false)

  if (!workflowEnabled) {
    return <WorkflowNotStarted status={status} />
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-10 w-10 rounded-full shrink-0" />
            <div className="flex-1 space-y-2 pt-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (isError || !instance) {
    if (canStartApproval) {
      return (
        <>
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <ShieldCheck className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-sm">Aprovação não iniciada</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                A prestação está pronta para aprovação. Selecione os aprovadores para iniciar o fluxo.
              </p>
            </div>
            <Button
              className="gap-2"
              onClick={() => setSelectApprovers(true)}
            >
              <ShieldCheck className="h-4 w-4" />
              Iniciar Aprovação
            </Button>
          </div>

          <SelectApproversDialog
            open={selectApprovers}
            onOpenChange={setSelectApprovers}
            responsibleName={responsibleName}
            isPending={startApprovalMutation.isPending}
            onConfirm={(approverIds) => {
              startApprovalMutation.mutate(
                { approverIds },
                { onSuccess: () => setSelectApprovers(false) }
              )
            }}
          />
        </>
      )
    }

    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center gap-3">
        <AlertTriangle className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Não foi possível carregar o fluxo de aprovação.
        </p>
      </div>
    )
  }

  const instanceStatusLabel = INSTANCE_STATUS_LABEL[instance.status]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
        <div>
          <p className="text-xs text-muted-foreground">Fluxo de aprovação</p>
          <p className="text-sm font-semibold">{instance.workflowName}</p>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "text-xs font-medium",
            instance.status === "COMPLETED"   && "border-green-400 bg-green-50 text-green-700",
            instance.status === "IN_PROGRESS" && "border-amber-400 bg-amber-50 text-amber-700",
            instance.status === "REJECTED"    && "border-red-400 bg-red-50 text-red-700",
            instance.status === "CANCELLED"   && "border-gray-300 bg-gray-50 text-gray-500",
          )}
        >
          {instanceStatusLabel}
        </Badge>
      </div>

      {/* Steps stepper */}
      <div>
        {instance.executions.map((execution, idx) => (
          <StepCard
            key={execution.id}
            execution={execution}
            isCurrent={execution.stepOrder === instance.currentStepOrder && instance.status === "IN_PROGRESS"}
            isLast={idx === instance.executions.length - 1}
            onApprove={() => setApproveTarget(execution)}
            onReject={() => setRejectTarget(execution)}
          />
        ))}
      </div>

      {/* Final state banner */}
      {instance.status === "COMPLETED" && (
        <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 dark:bg-green-950/20 px-4 py-3">
          <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-800 dark:text-green-300">
              Prestação aprovada
            </p>
            {instance.finishedAt && (
              <p className="text-xs text-green-600 dark:text-green-400">
                Concluído em {formatTs(instance.finishedAt)}
              </p>
            )}
          </div>
        </div>
      )}

      {instance.status === "REJECTED" && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 px-4 py-3">
          <XCircle className="h-5 w-5 text-red-500 shrink-0" />
          <p className="text-sm font-medium text-red-700 dark:text-red-400">
            Prestação rejeitada no fluxo de aprovação.
          </p>
        </div>
      )}

      {/* Dialogs */}
      <ApproveDialog
        open={!!approveTarget}
        onOpenChange={(v) => { if (!v) setApproveTarget(null) }}
        isPending={approveMutation.isPending}
        onConfirm={(password, comment) => {
          if (!approveTarget) return
          approveMutation.mutate(
            { instanceId: instance.id, executionId: approveTarget.id, payload: { signingPassword: password, comment: comment || undefined } },
            { onSuccess: () => setApproveTarget(null) }
          )
        }}
      />

      <RejectDialog
        open={!!rejectTarget}
        onOpenChange={(v) => { if (!v) setRejectTarget(null) }}
        isPending={rejectMutation.isPending}
        onConfirm={(comment) => {
          if (!rejectTarget) return
          rejectMutation.mutate(
            { instanceId: instance.id, executionId: rejectTarget.id, payload: { comment } },
            { onSuccess: () => setRejectTarget(null) }
          )
        }}
      />

      <SelectApproversDialog
        open={selectApprovers}
        onOpenChange={setSelectApprovers}
        responsibleName={responsibleName}
        isPending={startApprovalMutation.isPending}
        onConfirm={(approverIds) => {
          startApprovalMutation.mutate(
            { approverIds },
            { onSuccess: () => setSelectApprovers(false) }
          )
        }}
      />
    </div>
  )
}
