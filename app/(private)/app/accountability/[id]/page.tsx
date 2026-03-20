"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { AccountabilitySettingsDialog } from "@/modules/accountability-details/components/dialog/settings/accountability-settings-dialog"
import { SubmitConfirmDialog } from "@/modules/accountability-details/components/dialog/submit-confirm/submit-confirm-dialog"
import { AutoOrganizeDialog } from "@/modules/accountability-details/components/dialog/auto-organize/auto-organize-dialog"
import { AccountabilityPanel } from "@/modules/accountability-details/components/panel/accountability-panel"
import {
  AccountabilityProvider,
  useAccountability,
} from "@/modules/accountability-details/context/accountability-context"
import { AccountabilityService } from "@/modules/accountability-details/services/accountability.service"
import { AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import { statusLabels } from "@/utils/status-labels"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Download,
  FileText,
  Send,
  Settings,
  WandSparkles,
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useState } from "react"
import { accountabilityKeys } from "@/modules/accountability-details/hooks/queries/query-keys"

// ─── Status badge styles ───────────────────────────────────────────────────
const STATUS_BADGE_CLASS: Record<AccountabilityStatus, string> = {
  DRAFT:                "border-amber-400 bg-amber-400/10 text-amber-600",
  SUBMITTED:            "border-blue-400 bg-blue-400/10 text-blue-600",
  UNDER_REVIEW:         "border-indigo-400 bg-indigo-400/10 text-indigo-700",
  ADJUSTMENT_REQUESTED: "border-orange-400 bg-orange-400/10 text-orange-600",
  RESUBMITTED:          "border-cyan-400 bg-cyan-400/10 text-cyan-700",
  READY_FOR_APPROVAL:   "border-purple-400 bg-purple-400/10 text-purple-700",
  APPROVED:             "border-green-500 bg-green-500/10 text-green-700",
  REJECTED:             "border-red-400 bg-red-400/10 text-red-600",
  CANCELLED:            "border-gray-400 bg-gray-400/10 text-gray-500",
}

// Statuses from which the user can submit / re-submit
const SUBMITTABLE: AccountabilityStatus[] = [
  "DRAFT",
  "ADJUSTMENT_REQUESTED",
  "RESUBMITTED",
]

function formatDateShort(ts: number | undefined): string {
  if (!ts) return "—"
  const d = new Date(ts)
  return isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" })
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0] ?? "")
    .join("")
    .toUpperCase()
}

// ─── Inner component — consumes the AccountabilityContext ──────────────────
function AccountabilityDetailContent() {
  const { id, general, isLoading } = useAccountability()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [openSetting,       setOpenSetting]       = useState(false)
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false)
  const [autoOrganizeOpen,  setAutoOrganizeOpen]  = useState(false)

  const { title, code, status, username, startDate, endDate } = general.values

  const submitMutation = useMutation({
    mutationFn: () => AccountabilityService.update(id, { status: "SUBMITTED" }),
    onSuccess: (updated) => {
      queryClient.setQueryData(accountabilityKeys.general(id), updated)
    },
  })

  const canSubmit = SUBMITTABLE.includes(status)

  return (
    <div className="space-y-4">
      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="border shadow-md"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4 text-muted-foreground" />
          </Button>

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink className="text-xs" href="/app/accountability">
                  Prestações
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-xs font-medium">
                  {isLoading ? <Skeleton className="h-3 w-24" /> : code}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setOpenSetting(true)}
            variant="ghost"
            size="sm"
            className="border shadow-md"
          >
            <Settings className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {/* ── Info card ───────────────────────────────────────────────────── */}
      <div className="flex flex-col space-y-5 rounded-lg border border-border p-5 shadow-sm">
        {/* Title + status */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-1">
            {isLoading ? (
              <>
                <Skeleton className="h-6 w-72" />
                <Skeleton className="h-3 w-24" />
              </>
            ) : (
              <>
                <h1 className="text-xl font-semibold">{title || "—"}</h1>
                <p className="text-xs text-muted-foreground">{code}</p>
              </>
            )}
          </div>

          {!isLoading && status && (
            <Badge
              variant="secondary"
              className={STATUS_BADGE_CLASS[status] ?? ""}
            >
              {statusLabels[status] ?? status}
            </Badge>
          )}
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-6">
          {/* Responsible */}
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {isLoading ? "…" : getInitials(username ?? "")}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Responsável</span>
              {isLoading ? (
                <Skeleton className="h-4 w-32" />
              ) : (
                <span className="text-sm leading-none font-medium">
                  {username || "—"}
                </span>
              )}
            </div>
          </div>

          <Separator orientation="vertical" className="h-8" />

          {/* Period */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-green-100">
              <Calendar className="h-4 w-4 text-green-700" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Período</span>
              {isLoading ? (
                <Skeleton className="h-4 w-40" />
              ) : (
                <span className="flex items-center gap-1 text-sm leading-none font-medium">
                  {formatDateShort(startDate)}
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  {formatDateShort(endDate)}
                </span>
              )}
            </div>
          </div>

          <Separator orientation="vertical" className="h-8" />

          {/* Total */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-100">
              <FileText className="h-4 w-4 text-blue-700" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Total</span>
              {isLoading ? (
                <Skeleton className="h-4 w-24" />
              ) : (
                <span className="text-sm leading-none font-medium">
                  {general.values.totalAmount != null
                    ? new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format(general.values.totalAmount)
                    : "—"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-2 flex items-center justify-between border-t border-border pt-4">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Ações disponíveis
          </span>

          <div className="flex items-center gap-2">
            {/* Auto-organizar */}
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-violet-700 border-violet-200 hover:bg-violet-50"
              onClick={() => setAutoOrganizeOpen(true)}
            >
              <WandSparkles className="h-3.5 w-3.5" />
              Auto-organizar
            </Button>

            {/* Download */}
            <Button size="sm" variant="outline" className="gap-1.5">
              <Download className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">Download</span>
            </Button>

            {/* Enviar para análise — abre confirm dialog */}
            <Button
              size="sm"
              className="gap-1.5"
              disabled={!canSubmit || submitMutation.isPending}
              onClick={() => setSubmitConfirmOpen(true)}
            >
              <Send className="h-3.5 w-3.5" />
              {submitMutation.isPending ? "Enviando…" : "Enviar para análise"}
            </Button>
          </div>
        </div>
      </div>

      <AccountabilityPanel />

      <AccountabilitySettingsDialog active={openSetting} onChange={setOpenSetting} />

      {/* Pre-flight confirm dialog */}
      <SubmitConfirmDialog
        open={submitConfirmOpen}
        onOpenChange={setSubmitConfirmOpen}
        accountabilityId={id}
        isPending={submitMutation.isPending}
        onConfirm={() => submitMutation.mutate()}
      />

      {/* Auto-organize folders dialog */}
      <AutoOrganizeDialog
        open={autoOrganizeOpen}
        onOpenChange={setAutoOrganizeOpen}
        accountabilityId={id}
      />
    </div>
  )
}

// ─── Page wrapper — provides the context ─────────────────────────────────
export default function AccountabilityDetailPage() {
  const params = useParams()
  const id = (params?.id as string) ?? ""

  return (
    <AccountabilityProvider id={id}>
      <AccountabilityDetailContent />
    </AccountabilityProvider>
  )
}
