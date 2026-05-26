"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTITicketsQuery } from "@/modules/help/hooks/use-support-queries"
import {
  useAdminArticlesQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation,
} from "@/modules/help/hooks/use-help-articles-queries"
import { HelpArticle } from "@/modules/help/services/help-articles.service"
import { TicketStatus, TicketPriority, TicketCategory } from "@/modules/help/services/support.service"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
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
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  Inbox,
  ChevronRight,
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  User,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  MonitorCog,
} from "lucide-react"

/* ── display maps ── */

const STATUS_MAP: Record<TicketStatus, { label: string; dot: string; className: string }> = {
  OPEN:        { label: "Aberto",       dot: "bg-blue-500",    className: "border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400" },
  IN_PROGRESS: { label: "Em andamento", dot: "bg-amber-500",   className: "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400" },
  RESOLVED:    { label: "Resolvido",    dot: "bg-emerald-500", className: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400" },
  CLOSED:      { label: "Encerrado",    dot: "bg-gray-400",    className: "border-gray-200 bg-gray-50 text-gray-500 dark:bg-gray-800/30 dark:text-gray-400" },
}

const PRIORITY_MAP: Record<TicketPriority, { label: string; dot: string; className: string }> = {
  LOW:    { label: "Baixa",   dot: "bg-emerald-500", className: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400" },
  MEDIUM: { label: "Média",   dot: "bg-amber-500",   className: "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400" },
  HIGH:   { label: "Alta",    dot: "bg-orange-500",  className: "border-orange-200 bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400" },
  URGENT: { label: "Urgente", dot: "bg-red-500",     className: "border-red-200 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400" },
}

const CATEGORY_MAP: Record<TicketCategory, string> = {
  TECHNICAL: "Problema técnico",
  QUESTION:  "Dúvida",
  REQUEST:   "Solicitação",
  SUGGESTION:"Sugestão",
  ACCESS:    "Acesso",
  OTHER:     "Outro",
}

const STATUS_FILTERS: { value: TicketStatus | "ALL"; label: string }[] = [
  { value: "ALL",         label: "Todos" },
  { value: "OPEN",        label: "Abertos" },
  { value: "IN_PROGRESS", label: "Em andamento" },
  { value: "RESOLVED",    label: "Resolvidos" },
  { value: "CLOSED",      label: "Encerrados" },
]

/* ── ArticleFormDialog ── */

function ArticleFormDialog({
  open,
  onOpenChange,
  article,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  article?: HelpArticle
}) {
  const isEdit = !!article

  const [title,        setTitle]        = useState(article?.title        ?? "")
  const [content,      setContent]      = useState(article?.content      ?? "")
  const [category,     setCategory]     = useState(article?.category     ?? "")
  const [published,    setPublished]    = useState(article?.published    ?? false)
  const [displayOrder, setDisplayOrder] = useState(article?.displayOrder ?? 0)

  const createMutation = useCreateArticleMutation(() => onOpenChange(false))
  const updateMutation = useUpdateArticleMutation(() => onOpenChange(false))
  const isPending = createMutation.isPending || updateMutation.isPending

  const isValid = title.trim().length > 0 && content.trim().length > 0

  function handleSubmit() {
    if (!isValid) return
    const payload = {
      title: title.trim(),
      content: content.trim(),
      category: category.trim() || undefined,
      published,
      displayOrder,
    }
    if (isEdit && article) {
      updateMutation.mutate({ id: article.id, payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm">
            {isEdit
              ? <><Pencil className="size-4 text-primary" /> Editar artigo</>
              : <><Plus   className="size-4 text-primary" /> Novo artigo</>
            }
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Título <span className="text-destructive">*</span></label>
            <Input
              placeholder="Título do artigo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Categoria</label>
              <Input
                placeholder="ex: Acesso, Sistema, Prestações..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                maxLength={80}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Ordem de exibição</label>
              <Input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">Conteúdo <span className="text-destructive">*</span></label>
            <Textarea
              placeholder="Escreva a resposta / conteúdo do artigo..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              className="resize-none text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={published}
              onClick={() => setPublished((v) => !v)}
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                published ? "bg-primary" : "bg-muted-foreground/30",
              )}
            >
              <span className={cn(
                "inline-block h-4 w-4 rounded-full bg-white shadow transition-transform",
                published ? "translate-x-[18px]" : "translate-x-[2px]",
              )} />
            </button>
            <span className="text-sm">{published ? "Publicado" : "Rascunho"}</span>
            <span className="text-xs text-muted-foreground">
              {published ? "— visível para todos os usuários" : "— apenas administradores veem"}
            </span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid || isPending} className="gap-2">
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {isEdit ? "Salvar" : "Criar artigo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ── TicketsTab ── */

function TicketsTab() {
  const router = useRouter()
  const [activeFilter, setActiveFilter] = useState<TicketStatus | "ALL">("ALL")

  const statusParam = activeFilter === "ALL" ? undefined : activeFilter
  const { data: tickets, isLoading } = useTITicketsQuery(statusParam)

  const urgentCount   = tickets?.filter((t) => t.priority === "URGENT" && t.status !== "CLOSED").length ?? 0
  const openCount     = tickets?.filter((t) => t.status === "OPEN").length ?? 0
  const progressCount = tickets?.filter((t) => t.status === "IN_PROGRESS").length ?? 0
  const resolvedCount = tickets?.filter((t) => t.status === "RESOLVED" || t.status === "CLOSED").length ?? 0

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Abertos",      value: openCount,     icon: Ticket,        bg: "bg-blue-100 dark:bg-blue-950/40",     text: "text-blue-600" },
          { label: "Em andamento", value: progressCount, icon: Clock,         bg: "bg-amber-100 dark:bg-amber-950/40",   text: "text-amber-600" },
          { label: "Urgentes",     value: urgentCount,   icon: AlertTriangle, bg: "bg-red-100 dark:bg-red-950/40",       text: "text-red-600" },
          { label: "Resolvidos",   value: resolvedCount, icon: CheckCircle2,  bg: "bg-emerald-100 dark:bg-emerald-950/40",text: "text-emerald-600" },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3.5 shadow-sm">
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

      {/* Filter */}
      <div className="flex gap-1 rounded-xl border bg-muted/30 p-1">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setActiveFilter(f.value)}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
              activeFilter === f.value
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_1fr_120px_32px] gap-4 border-b bg-muted/30 px-5 py-2.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:grid">
          <span>Assunto</span><span>Usuário</span><span>Tipo</span>
          <span>Prioridade</span><span>Status</span><span>Aberto em</span><span />
        </div>

        {isLoading && (
          <div className="divide-y">
            {[1,2,3,4].map((i) => (
              <div key={i} className="grid grid-cols-[1.5fr_1fr_1fr_1fr_1fr_120px_32px] gap-4 px-5 py-4">
                {[1,2,3,4,5,6].map((j) => <Skeleton key={j} className="h-4 w-full" />)}
              </div>
            ))}
          </div>
        )}

        {!isLoading && (tickets ?? []).length > 0 && (
          <div className="divide-y">
            {(tickets ?? []).map((ticket) => {
              const status   = STATUS_MAP[ticket.status]
              const priority = PRIORITY_MAP[ticket.priority]
              const category = CATEGORY_MAP[ticket.category]
              const isUrgent = ticket.priority === "URGENT" && ticket.status !== "CLOSED"
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => router.push(`/admin/help/${ticket.id}`)}
                  className={cn(
                    "grid w-full cursor-pointer grid-cols-1 gap-2 px-5 py-3.5 text-left text-sm transition-colors hover:bg-muted/40 sm:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_120px_32px] sm:items-center sm:gap-4",
                    isUrgent && "bg-red-50/40 dark:bg-red-950/10",
                  )}
                >
                  <div>
                    <p className="font-medium leading-snug line-clamp-1">{ticket.subject}</p>
                    <p className="text-[11px] text-muted-foreground">{ticket.protocol}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted">
                      <User size={10} className="text-muted-foreground" />
                    </div>
                    <span className="text-xs text-muted-foreground truncate">{ticket.userName}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{category}</span>
                  <span className={cn("inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", priority.className)}>
                    <span className={cn("size-1.5 rounded-full", priority.dot)} />{priority.label}
                  </span>
                  <span className={cn("inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", status.className)}>
                    <span className={cn("size-1.5 rounded-full", status.dot)} />{status.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {format(new Date(ticket.createdAt), "dd MMM yyyy", { locale: ptBR })}
                  </span>
                  <ChevronRight size={14} className="hidden shrink-0 text-muted-foreground sm:block" />
                </button>
              )
            })}
          </div>
        )}

        {!isLoading && (tickets ?? []).length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2.5 px-5 py-14 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted">
              <Inbox size={20} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">Nenhum chamado encontrado</p>
            <p className="text-xs text-muted-foreground">Não há chamados para o filtro selecionado.</p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── ArticlesTab ── */

function ArticlesTab() {
  const { data: articles = [], isLoading } = useAdminArticlesQuery()
  const deleteMutation = useDeleteArticleMutation()

  const [createOpen,   setCreateOpen]   = useState(false)
  const [editTarget,   setEditTarget]   = useState<HelpArticle | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const grouped = articles.reduce<Record<string, HelpArticle[]>>((acc, a) => {
    const key = a.category ?? "Sem categoria"
    if (!acc[key]) acc[key] = []
    acc[key].push(a)
    return acc
  }, {})

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {articles.length} {articles.length === 1 ? "artigo" : "artigos"} cadastrados
        </p>
        <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5">
          <Plus className="size-4" /> Novo artigo
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1,2,3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
        </div>
      )}

      {!isLoading && articles.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-14 gap-2 text-center">
          <BookOpen className="size-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">Nenhum artigo cadastrado.</p>
          <Button size="sm" variant="outline" onClick={() => setCreateOpen(true)} className="gap-1.5">
            <Plus className="size-4" /> Criar primeiro artigo
          </Button>
        </div>
      )}

      {!isLoading && articles.length > 0 && (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category} className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-1">
                {category}
              </p>
              {items.map((article) => (
                <div
                  key={article.id}
                  className="flex items-start justify-between gap-4 rounded-xl border bg-card px-4 py-3.5 shadow-sm"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium leading-snug truncate">{article.title}</p>
                      <Badge
                        variant="outline"
                        className={cn(
                          "shrink-0 text-[10px]",
                          article.published
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                            : "border-gray-300 bg-gray-50 text-gray-500 dark:bg-gray-800/30 dark:text-gray-400",
                        )}
                      >
                        {article.published ? <Eye className="size-2.5 mr-1" /> : <EyeOff className="size-2.5 mr-1" />}
                        {article.published ? "Publicado" : "Rascunho"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{article.content}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Atualizado em {format(new Date(article.updatedAt), "dd MMM yyyy", { locale: ptBR })}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      onClick={() => setEditTarget(article)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(article.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      <ArticleFormDialog open={createOpen} onOpenChange={setCreateOpen} />

      {editTarget && (
        <ArticleFormDialog
          open
          onOpenChange={(v) => { if (!v) setEditTarget(null) }}
          article={editTarget}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(v) => { if (!v) setDeleteTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover artigo</AlertDialogTitle>
            <AlertDialogDescription>
              O artigo será removido permanentemente e não aparecerá mais para os usuários.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => {
                if (deleteTarget) deleteMutation.mutate(deleteTarget, { onSuccess: () => setDeleteTarget(null) })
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

/* ── Page ── */

const TABS = [
  { value: "tickets",  label: "Chamados", icon: Ticket    },
  { value: "articles", label: "Artigos",  icon: BookOpen  },
] as const
type Tab = (typeof TABS)[number]["value"]

export default function TIPanelPage() {
  const [activeTab, setActiveTab] = useState<Tab>("tickets")

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <MonitorCog className="size-5 text-primary" />
            Painel TI
          </h1>
          <p className="text-sm text-muted-foreground">
            Gerencie chamados de suporte e artigos da base de conhecimento.
          </p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-0.5 rounded-xl border bg-muted/40 p-1 w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                activeTab === tab.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeTab === "tickets"  && <TicketsTab />}
      {activeTab === "articles" && <ArticlesTab />}
    </div>
  )
}
