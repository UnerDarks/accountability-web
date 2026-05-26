"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// ── Tab components ──────────────────────────────────────────────────────────
import { OverviewTab }         from "@/modules/analysis/components/review/overview-tab"
import { ReconciliationTab }   from "@/modules/analysis/components/review/reconciliation-tab"
import { FlagsTab }            from "@/modules/analysis/components/review/flags-tab"
import { HistoryTab }          from "@/modules/analysis/components/review/history-tab"
import { NotesTab }            from "@/modules/analysis/components/review/notes-tab"
import { ChecklistDialog }     from "@/modules/analysis/components/review/checklist-dialog"
import { AnalysisDocumentsTable } from "@/modules/analysis/components/review/analysis-documents-table"
import { DocumentDetailSheet } from "@/modules/analysis/components/review/document-detail-sheet"
import { FlagDocumentDialog }  from "@/modules/analysis/components/review/flag-document-dialog"
import { ReviewActionDialog }  from "@/modules/analysis/components/review/review-action-dialog"

// ── Inline tabs ─────────────────────────────────────────────────────────────
import { ReportTab } from "./report-tab"

// ── Queries / mutations ─────────────────────────────────────────────────────
import {
  useReviewAccountabilityQuery,
  useReviewDocumentsQuery,
  useReviewHistoryQuery,
  useReviewReportQuery,
  useReviewNotesQuery,
  useReconciliationQuery,
  useRiskScoreQuery,
  useVerifiedDocumentsQuery,
} from "@/modules/analysis/hooks/queries/use-review-query"
import {
  useAddFlag,
  useAddNote,
  useCompleteReview,
  useDeleteNote,
  useMarkDocumentVerified,
  useRejectReview,
  useReturnToFinance,
  useUnmarkDocumentVerified,
} from "@/modules/analysis/hooks/mutations/use-review-mutations"

// ── Models ──────────────────────────────────────────────────────────────────
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"

// ── Icons ───────────────────────────────────────────────────────────────────
import {
  AlertTriangle, ArrowLeft, Calendar, CheckCircle2,
  FileText, Flag, History, LayoutDashboard, NotebookPen,
  RotateCcw, Scale, Sparkles, User, XCircle,
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useCallback, useMemo, useState } from "react"
import { formatDate } from "@/utils/format-date"

// ── Constants ─────────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  SUBMITTED:            { label: "Aguardando Triagem",  className: "border-blue-200 bg-blue-50 text-blue-700"     },
  UNDER_REVIEW:         { label: "Em Análise",          className: "border-violet-200 bg-violet-50 text-violet-700" },
  READY_FOR_APPROVAL:   { label: "Pronto p/ Aprovação", className: "border-cyan-200 bg-cyan-50 text-cyan-700"     },
  ADJUSTMENT_REQUESTED: { label: "Ajuste Solicitado",   className: "border-amber-200 bg-amber-50 text-amber-700"   },
  APPROVED:             { label: "Aprovado",            className: "border-green-200 bg-green-50 text-green-700"   },
  REJECTED:             { label: "Rejeitado",           className: "border-red-200 bg-red-50 text-red-600"         },
}

type MainTab = "overview" | "documents" | "report" | "reconciliation" | "flags" | "history" | "notes"
type ActionType = "complete" | "return" | "reject"

// ── Stat Pill ─────────────────────────────────────────────────────────────────

function StatPill({
  icon, label, value, accent, loading,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  accent?: "green" | "amber" | "red"
  loading: boolean
}) {
  const colors = {
    green: "border-green-200 bg-green-50 text-green-700",
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    red:   "border-red-200 bg-red-50 text-red-600",
  }
  return loading ? (
    <Skeleton className="h-6 w-24 rounded-full" />
  ) : (
    <div className={cn(
      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
      accent ? colors[accent] : "border-border bg-muted/60 text-muted-foreground",
    )}>
      {icon}
      <span>{label}:</span>
      <span className="font-bold">{value}</span>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AnalysisDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()

  const { data: accountability, isLoading: loadingAcc }    = useReviewAccountabilityQuery(id)
  const { data: documents = [],  isLoading: loadingDocs }   = useReviewDocumentsQuery(id)
  const { data: reportLines,     isLoading: loadingReport }  = useReviewReportQuery(id)
  const { data: reconciliation,  isLoading: loadingRecon }   = useReconciliationQuery(id)
  const { data: riskScore,       isLoading: loadingRisk }    = useRiskScoreQuery(id)
  const { data: reviewHistory = [] } = useReviewHistoryQuery(id)

  const activeReviewId = useMemo(
    () => reviewHistory.find(r => !r.finishedAt)?.id ?? reviewHistory.at(-1)?.id,
    [reviewHistory],
  )

  const { data: notes, isLoading: loadingNotes }          = useReviewNotesQuery(activeReviewId)
  const { data: backendVerifiedIds = [] }                  = useVerifiedDocumentsQuery(activeReviewId)

  const isUnderReview = accountability?.status === "UNDER_REVIEW"

  const completeReview       = useCompleteReview(id)
  const returnToFinance      = useReturnToFinance(id)
  const rejectReview         = useRejectReview(id)
  const addFlag              = useAddFlag(id)
  const addNote              = useAddNote(activeReviewId ?? "")
  const deleteNote           = useDeleteNote(activeReviewId ?? "")
  const markVerified         = useMarkDocumentVerified(activeReviewId ?? "")
  const unmarkVerified       = useUnmarkDocumentVerified(activeReviewId ?? "")

  // ── State ──────────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab]               = useState<MainTab>("overview")
  const [autoAnalysisHint, setAutoAnalysisHint] = useState(false)
  // IDs verificados localmente nesta sessão (otimista) — mergeado com dados do backend
  const [localVerifiedIds, setLocalVerifiedIds] = useState<Set<string>>(new Set())
  const [sheetDoc, setSheetDoc]                 = useState<DocumentReviewModel | null>(null)
  const [sheetOpen, setSheetOpen]               = useState(false)
  const [flagTarget, setFlagTarget]             = useState<DocumentReviewModel | null>(null)
  const [flagOpen, setFlagOpen]                 = useState(false)
  const [actionType, setActionType]             = useState<ActionType | null>(null)
  const [actionOpen, setActionOpen]             = useState(false)
  const [checklistOpen, setChecklistOpen]       = useState(false)

  // Merge backend + local (atualização otimista)
  const viewedDocIds = useMemo(() => {
    const merged = new Set(backendVerifiedIds.map(String))
    localVerifiedIds.forEach(id => merged.add(id))
    return merged
  }, [backendVerifiedIds, localVerifiedIds])

  // ── Handlers ──────────────────────────────────────────────────────────────
  const openSheet = useCallback((doc: DocumentReviewModel) => {
    // Otimista: marca localmente de imediato
    setLocalVerifiedIds(prev => new Set(prev).add(doc.id))
    // Persiste no backend (fire-and-forget, idempotente)
    if (activeReviewId) {
      markVerified.mutate(doc.id)
    }
    setSheetDoc(doc)
    setSheetOpen(true)
  }, [activeReviewId, markVerified])

  function openFlag(doc: DocumentReviewModel)  { setFlagTarget(doc); setFlagOpen(true) }
  function openAction(type: ActionType)        { setActionType(type); setActionOpen(true) }

  function handleFlagSubmit(flagType: string, serverty: string, note: string) {
    if (!flagTarget) return
    addFlag.mutate(
      { documentId: flagTarget.id, payload: { flagType, serverty, note } },
      { onSuccess: () => { setFlagOpen(false); setFlagTarget(null) } },
    )
  }

  function handleActionConfirm(comment: string) {
    if (!activeReviewId || !actionType) return
    const opts = { onSuccess: () => { setActionOpen(false); router.push("/app/analysis") } }
    if (actionType === "complete")    completeReview.mutate(activeReviewId, opts)
    else if (actionType === "return") returnToFinance.mutate({ reviewId: activeReviewId, comment }, opts)
    else if (actionType === "reject") rejectReview.mutate({ reviewId: activeReviewId, comment }, opts)
  }

  function handleChecklistConfirm() {
    if (!activeReviewId) return
    completeReview.mutate(activeReviewId, {
      onSuccess: () => { setChecklistOpen(false); router.push("/app/analysis") },
    })
  }

  const actionPending = completeReview.isPending || returnToFinance.isPending || rejectReview.isPending

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const nfs        = documents.filter(d => d.documentType === "NOTA_FISCAL")
    const matched    = nfs.filter(d => d.hasDocument)
    const unmatched  = nfs.filter(d => !d.hasDocument)
    const flagged    = documents.filter(d => d.openFlagsCount > 0)
    const failed     = documents.filter(d => d.status === "FAILED")
    const totalFlags = documents.reduce((s, d) => s + d.openFlagsCount, 0)
    return {
      total: documents.length,
      nfs: nfs.length,
      matched: matched.length,
      unmatched: unmatched.length,
      flagged: flagged.length,
      failed: failed.length,
      totalFlags,
    }
  }, [documents])

  const statusCfg = STATUS_LABEL[accountability?.status ?? ""] ?? { label: accountability?.status ?? "", className: "" }

  const TABS: { key: MainTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: "overview",       label: "Visão Geral",  icon: <LayoutDashboard size={11} /> },
    { key: "documents",      label: "Documentos",   icon: <FileText size={11} />,        count: stats.total },
    { key: "report",         label: "Relatório",    icon: <FileText size={11} />,        count: reportLines?.length },
    { key: "reconciliation", label: "Conferência",  icon: <Scale size={11} /> },
    { key: "flags",          label: "Flags",        icon: <Flag size={11} />,            count: stats.totalFlags },
    { key: "history",        label: "Histórico",    icon: <History size={11} />,         count: reviewHistory.length },
    { key: "notes",          label: "Anotações",    icon: <NotebookPen size={11} />,     count: notes?.length },
  ]

  return (
    <div className="flex min-h-full flex-col">

      {/* ══ STICKY HEADER ═══════════════════════════════════════════════════ */}
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="px-6 pt-4 pb-0">

          {/* Row 1: back + title + status */}
          <div className="flex flex-wrap items-start gap-3 pb-3">
            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs shrink-0" onClick={() => router.back()}>
              <ArrowLeft size={13} /> Voltar
            </Button>

            {loadingAcc ? (
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-5 w-72" />
                <Skeleton className="h-3.5 w-48" />
              </div>
            ) : accountability ? (
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-semibold text-foreground truncate">{accountability.title}</h1>
                  <Badge variant="outline" className={cn("text-[11px]", statusCfg.className)}>
                    {statusCfg.label}
                  </Badge>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="font-mono">{accountability.code}</span>
                  <span className="flex items-center gap-1"><User size={10} /> {accountability.username}</span>
                  {accountability.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar size={10} />
                      {formatDate(accountability.startDate)} → {formatDate(accountability.endDate)}
                    </span>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Row 2: stat pills */}
          <div className="flex flex-wrap gap-2 pb-3">
            <StatPill icon={<FileText size={11} />} label="Total" value={stats.total} loading={loadingDocs} />
            <StatPill
              icon={<CheckCircle2 size={11} />}
              label="NFs conferidas"
              value={`${stats.matched}/${stats.nfs}`}
              accent={stats.unmatched > 0 ? "amber" : "green"}
              loading={loadingDocs}
            />
            {stats.unmatched > 0 && (
              <StatPill icon={<AlertTriangle size={11} />} label="Sem correspondência" value={stats.unmatched} accent="amber" loading={false} />
            )}
            {stats.totalFlags > 0 && (
              <StatPill icon={<Flag size={11} />} label="Flags" value={stats.totalFlags} accent="red" loading={false} />
            )}
            {stats.failed > 0 && (
              <StatPill icon={<XCircle size={11} />} label="Falha OCR" value={stats.failed} accent="red" loading={false} />
            )}
            {/* Progress pill */}
            {stats.total > 0 && viewedDocIds.size > 0 && (
              <StatPill
                icon={<CheckCircle2 size={11} />}
                label="Verificados"
                value={`${viewedDocIds.size}/${stats.total}`}
                accent={viewedDocIds.size >= stats.total ? "green" : undefined}
                loading={false}
              />
            )}
          </div>

          {/* Row 3: tab bar */}
          <div className="flex gap-0.5 overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "relative flex items-center gap-1.5 whitespace-nowrap px-3 py-2 text-xs font-medium transition-colors",
                  activeTab === tab.key
                    ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className={cn(activeTab === tab.key ? "text-primary" : "text-muted-foreground")}>
                  {tab.icon}
                </span>
                {tab.label}
                {tab.count != null && (
                  <span className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    activeTab === tab.key ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                    tab.key === "flags" && (tab.count ?? 0) > 0 && "bg-red-100 text-red-600",
                  )}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ══ CONTENT ═════════════════════════════════════════════════════════ */}
      <div className="flex-1 px-6 py-5">

        {activeTab === "overview" && (
          <OverviewTab
            documents={documents}
            reportLines={reportLines}
            reviewHistory={reviewHistory}
            riskScore={riskScore}
            loadingRiskScore={loadingRisk}
            stats={stats}
            viewedCount={viewedDocIds.size}
            loadingDocs={loadingDocs}
            loadingReport={loadingReport}
            onNavigate={tab => setActiveTab(tab as MainTab)}
          />
        )}

        {activeTab === "documents" && (
          <div className="flex flex-col gap-4">
            {/* Análise Automática banner */}
            <div className="flex items-center justify-between rounded-xl border border-violet-200 bg-gradient-to-r from-violet-50 to-purple-50 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100">
                  <Sparkles size={15} className="text-violet-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-violet-900">Análise Automática</p>
                  <p className="text-[11px] text-violet-600/80">
                    Detecção inteligente de inconsistências entre documentos e relatório
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {autoAnalysisHint && (
                  <span className="animate-pulse text-[11px] text-violet-500">Em breve…</span>
                )}
                <span className="rounded-full border border-violet-300 bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-600">
                  Em breve
                </span>
                <Button
                  size="sm"
                  className="h-7 gap-1.5 bg-violet-600 text-white hover:bg-violet-700 text-xs"
                  onClick={() => { setAutoAnalysisHint(true); setTimeout(() => setAutoAnalysisHint(false), 3000) }}
                >
                  <Sparkles size={12} /> Executar
                </Button>
              </div>
            </div>

            <AnalysisDocumentsTable
              documents={documents}
              isLoading={loadingDocs}
              onSelectDoc={openSheet}
              onAddFlag={openFlag}
              viewedDocIds={viewedDocIds}
            />
          </div>
        )}

        {activeTab === "report" && (
          <ReportTab data={reportLines} isLoading={loadingReport} />
        )}

        {activeTab === "reconciliation" && (
          <ReconciliationTab
            accountabilityId={id}
            documents={documents}
            reportLines={reportLines}
            reconciliation={reconciliation}
            loadingDocs={loadingDocs}
            loadingReport={loadingReport}
            loadingReconciliation={loadingRecon}
            canLink={isUnderReview}
          />
        )}

        {activeTab === "flags" && (
          <FlagsTab
            documents={documents}
            onSelectDoc={doc => { openSheet(doc); }}
          />
        )}

        {activeTab === "history" && (
          <HistoryTab reviewHistory={reviewHistory} />
        )}

        {activeTab === "notes" && (
          <NotesTab
            notes={notes}
            isLoading={loadingNotes}
            isReadOnly={!isUnderReview}
            onAdd={content => addNote.mutate(content)}
            onDelete={noteId => deleteNote.mutate(noteId)}
            isAdding={addNote.isPending}
            isDeleting={deleteNote.isPending}
          />
        )}
      </div>

      {/* ══ STICKY ACTION BAR ═══════════════════════════════════════════════ */}
      {isUnderReview && (
        <div className="sticky bottom-0 z-10 border-t border-border bg-background/95 backdrop-blur px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {stats.totalFlags > 0 && (
                <span className="flex items-center gap-1 font-medium text-red-600">
                  <Flag size={12} /> {stats.totalFlags} flag{stats.totalFlags > 1 ? "s" : ""} aberta{stats.totalFlags > 1 ? "s" : ""}
                </span>
              )}
              {stats.unmatched > 0 && (
                <span className="flex items-center gap-1 font-medium text-amber-600">
                  <AlertTriangle size={12} /> {stats.unmatched} NF{stats.unmatched > 1 ? "s" : ""} sem correspondência
                </span>
              )}
              {stats.totalFlags === 0 && stats.unmatched === 0 && (
                <span className="text-muted-foreground">
                  {viewedDocIds.size}/{stats.total} verificados
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 border-amber-300 text-amber-700 hover:bg-amber-50"
                onClick={() => openAction("return")}
                disabled={actionPending}
              >
                <RotateCcw size={13} /> Devolver para Ajuste
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 border-red-300 text-red-600 hover:bg-red-50"
                onClick={() => openAction("reject")}
                disabled={actionPending}
              >
                <XCircle size={13} /> Rejeitar
              </Button>
              <Separator orientation="vertical" className="h-5" />
              <Button
                size="sm"
                className="h-8 gap-1.5 bg-green-600 text-white hover:bg-green-700"
                onClick={() => setChecklistOpen(true)}
                disabled={actionPending}
              >
                <CheckCircle2 size={13} /> Completar Análise
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ══ DIALOGS ════════════════════════════════════════════════════════ */}
      <DocumentDetailSheet
        doc={sheetDoc}
        open={sheetOpen}
        onOpenChange={v => { setSheetOpen(v); if (!v) setSheetDoc(null) }}
        onAddFlag={doc => { setSheetOpen(false); setTimeout(() => openFlag(doc), 150) }}
        reconciliation={reconciliation}
      />
      <FlagDocumentDialog
        document={flagTarget}
        open={flagOpen}
        onOpenChange={v => { setFlagOpen(v); if (!v) setFlagTarget(null) }}
        onSubmit={handleFlagSubmit}
        isPending={addFlag.isPending}
      />
      <ReviewActionDialog
        action={actionType}
        open={actionOpen}
        onOpenChange={v => { setActionOpen(v); if (!v) setActionType(null) }}
        onConfirm={handleActionConfirm}
        isPending={actionPending}
      />
      <ChecklistDialog
        open={checklistOpen}
        onOpenChange={setChecklistOpen}
        onConfirm={handleChecklistConfirm}
        isPending={completeReview.isPending}
        stats={stats}
        viewedCount={viewedDocIds.size}
      />
    </div>
  )
}
