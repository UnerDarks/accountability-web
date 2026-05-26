"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useTITicketQuery,
  useTIMessagesQuery,
  useSendTechMessageMutation,
  useUpdateTicketStatusMutation,
  useAssignToMeMutation,
} from "@/modules/help/hooks/use-support-queries"
import { TicketStatus, TicketPriority, TicketCategory, ChatMessage } from "@/modules/help/services/support.service"
import {
  ArrowLeft,
  Send,
  User,
  Headphones,
  Info,
  CheckCheck,
  AlertCircle,
  UserCheck,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format, isToday, isYesterday, isSameDay } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/* ── display maps ── */

const STATUS_MAP: Record<TicketStatus, { label: string; dot: string; className: string }> = {
  OPEN:        { label: "Aberto",       dot: "bg-blue-500",    className: "border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400" },
  IN_PROGRESS: { label: "Em andamento", dot: "bg-amber-500",   className: "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400" },
  RESOLVED:    { label: "Resolvido",    dot: "bg-emerald-500", className: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400" },
  CLOSED:      { label: "Encerrado",    dot: "bg-gray-400",    className: "border-gray-200 bg-gray-50 text-gray-500 dark:bg-gray-800/30 dark:text-gray-400" },
}

const PRIORITY_MAP: Record<TicketPriority, { label: string; dot: string }> = {
  LOW:    { label: "Baixa",   dot: "bg-emerald-500" },
  MEDIUM: { label: "Média",   dot: "bg-amber-500" },
  HIGH:   { label: "Alta",    dot: "bg-orange-500" },
  URGENT: { label: "Urgente", dot: "bg-red-500" },
}

const CATEGORY_MAP: Record<TicketCategory, string> = {
  TECHNICAL: "Problema técnico",
  QUESTION:  "Dúvida",
  REQUEST:   "Solicitação",
  SUGGESTION:"Sugestão",
  ACCESS:    "Acesso / Permissão",
  OTHER:     "Outro",
}

const STATUS_OPTIONS: { value: TicketStatus; label: string; className: string }[] = [
  { value: "OPEN",        label: "Aberto",       className: "text-blue-700" },
  { value: "IN_PROGRESS", label: "Em andamento", className: "text-amber-700" },
  { value: "RESOLVED",    label: "Resolvido",    className: "text-emerald-700" },
  { value: "CLOSED",      label: "Encerrado",    className: "text-gray-500" },
]

/* ── helpers ── */

function formatDayLabel(date: Date) {
  if (isToday(date)) return "Hoje"
  if (isYesterday(date)) return "Ontem"
  return format(date, "d 'de' MMMM", { locale: ptBR })
}

function groupByDay(messages: ChatMessage[]) {
  const groups: { date: Date; messages: ChatMessage[] }[] = []
  messages.forEach((msg) => {
    const d = new Date(msg.createdAt)
    const last = groups[groups.length - 1]
    if (!last || !isSameDay(last.date, d)) groups.push({ date: d, messages: [msg] })
    else last.messages.push(msg)
  })
  return groups
}

/* ── message bubble (tech view — user on left, tech on right) ── */

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isTech   = msg.senderRole === "TECHNICIAN"
  const isSystem = msg.senderRole === "SYSTEM"
  const time = format(new Date(msg.createdAt), "HH:mm")

  if (isSystem) {
    return (
      <div className="flex items-center justify-center gap-2 py-1">
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-[11px] text-muted-foreground">
          <Info size={11} />
          <span>{msg.content}</span>
          <span className="opacity-60">· {time}</span>
        </div>
      </div>
    )
  }

  if (isTech) {
    return (
      <div className="flex justify-end">
        <div className="flex max-w-[75%] flex-col items-end gap-1">
          <span className="mr-0.5 text-[10px] font-medium text-muted-foreground">
            {msg.senderName ?? "Suporte TI"} (TI)
          </span>
          <div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-sm">
            <p className="leading-relaxed">{msg.content}</p>
          </div>
          <span className="text-[10px] text-muted-foreground">{time}</span>
        </div>
      </div>
    )
  }

  // User message — left side
  return (
    <div className="flex items-end gap-2.5">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted ring-2 ring-background">
        <User size={13} className="text-muted-foreground" />
      </div>
      <div className="flex max-w-[75%] flex-col gap-1">
        <span className="ml-0.5 text-[10px] font-medium text-muted-foreground">
          {msg.senderName ?? "Usuário"}
        </span>
        <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-2.5 text-sm shadow-sm">
          <p className="leading-relaxed">{msg.content}</p>
        </div>
        <span className="ml-0.5 text-[10px] text-muted-foreground">{time}</span>
      </div>
    </div>
  )
}

/* ── page ── */

export default function TIChatPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [input, setInput] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { data: ticket, isLoading: ticketLoading } = useTITicketQuery(id)
  const { data: messages, isLoading: messagesLoading } = useTIMessagesQuery(id)
  const sendMutation     = useSendTechMessageMutation(id)
  const statusMutation   = useUpdateTicketStatusMutation(id)
  const assignMutation   = useAssignToMeMutation(id)

  const isClosed = ticket?.status === "CLOSED"
  const canSend  = input.trim().length > 0 && !sendMutation.isPending && !isClosed

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  function handleSend() {
    if (!canSend) return
    const content = input.trim()
    setInput("")
    sendMutation.mutate(content)
    textareaRef.current?.focus()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const groups = messages ? groupByDay(messages) : []

  return (
    <div className="flex h-[calc(100vh-56px-48px)] gap-0">
      {/* ── Chat column ── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-5 py-3.5 shadow-sm">
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => router.push("/admin/help")}>
            <ArrowLeft size={16} />
          </Button>

          {ticketLoading ? (
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-3 w-48" />
            </div>
          ) : ticket ? (
            <div className="flex flex-1 items-center justify-between gap-3 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-muted-foreground shrink-0">{ticket.protocol}</span>
                  <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium shrink-0", STATUS_MAP[ticket.status].className)}>
                    <span className={cn("size-1.5 rounded-full", STATUS_MAP[ticket.status].dot)} />
                    {STATUS_MAP[ticket.status].label}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm font-medium">{ticket.subject}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {!ticket.assignedTo && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={() => assignMutation.mutate()}
                    disabled={assignMutation.isPending}
                  >
                    <UserCheck size={13} />
                    Assumir
                  </Button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs" disabled={isClosed}>
                      Alterar status
                      <ChevronDown size={12} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    {STATUS_OPTIONS.filter(o => o.value !== ticket.status).map((opt) => (
                      <DropdownMenuItem
                        key={opt.value}
                        className={cn("text-sm gap-2", opt.className)}
                        onClick={() => statusMutation.mutate(opt.value)}
                        disabled={statusMutation.isPending}
                      >
                        <span className={cn("size-2 rounded-full", STATUS_MAP[opt.value].dot)} />
                        {opt.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ) : null}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
            {messagesLoading && (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className={cn("flex", i % 2 === 0 ? "justify-end" : "gap-2.5")}>
                    {i % 2 !== 0 && <Skeleton className="h-7 w-7 rounded-full shrink-0" />}
                    <Skeleton className={cn("h-12 rounded-2xl", i % 2 === 0 ? "w-56" : "w-64")} />
                  </div>
                ))}
              </div>
            )}

            {!messagesLoading && groups.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                  <Headphones size={18} className="text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">Nenhuma mensagem ainda</p>
                <p className="text-xs text-muted-foreground">Responda o chamado abaixo para iniciar a conversa.</p>
              </div>
            )}

            {groups.map((group, gi) => (
              <div key={gi} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-[11px] text-muted-foreground">{formatDayLabel(group.date)}</span>
                  <div className="h-px flex-1 bg-border" />
                </div>
                {group.messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)}
              </div>
            ))}

            {isClosed && (
              <div className="flex items-center justify-center gap-2 py-2">
                <div className="flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-[11px] text-muted-foreground">
                  <CheckCheck size={11} />
                  <span>Este chamado está encerrado</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input */}
        <div className="shrink-0 border-t border-border bg-card px-4 py-3">
          <div className="mx-auto max-w-3xl">
            {isClosed ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
                <AlertCircle size={14} />
                <span>Chamado encerrado.</span>
              </div>
            ) : (
              <div className="flex items-end gap-2.5">
                <div className="flex-1 rounded-xl border border-border bg-background transition-shadow focus-within:ring-2 focus-within:ring-ring/40">
                  <Textarea
                    ref={textareaRef}
                    placeholder="Responda ao usuário... (Enter para enviar)"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    className="max-h-32 min-h-11 resize-none border-0 bg-transparent px-4 py-3 text-sm shadow-none focus-visible:ring-0"
                  />
                </div>
                <Button size="icon" className="h-11 w-11 shrink-0 rounded-xl" onClick={handleSend} disabled={!canSend}>
                  <Send size={16} />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Info panel ── */}
      <div className="hidden w-72 shrink-0 flex-col gap-4 overflow-y-auto border-l border-border bg-card px-5 py-5 lg:flex">
        {ticketLoading ? (
          <div className="space-y-3">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-4 w-full" />)}
          </div>
        ) : ticket ? (
          <>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Chamado</p>
              <p className="mt-1 text-sm font-semibold">{ticket.protocol}</p>
              <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{ticket.subject}</p>
            </div>

            <div className="space-y-2.5 rounded-xl border border-border p-3">
              {[
                { label: "Tipo",       value: CATEGORY_MAP[ticket.category] },
                { label: "Prioridade", value: PRIORITY_MAP[ticket.priority].label },
                { label: "Status",     value: STATUS_MAP[ticket.status].label },
                { label: "Atribuído",  value: ticket.assignedTo ?? "Não atribuído" },
                { label: "Aberto em",  value: format(new Date(ticket.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR }) },
                ...(ticket.resolvedAt ? [{ label: "Resolvido em", value: format(new Date(ticket.resolvedAt), "dd/MM/yyyy HH:mm", { locale: ptBR }) }] : []),
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground shrink-0">{row.label}</span>
                  <span className="text-[11px] font-medium text-right">{row.value}</span>
                </div>
              ))}
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Usuário</p>
              <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-border p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                  <User size={14} className="text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{ticket.userName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{ticket.userEmail}</p>
                </div>
              </div>
            </div>

            {ticket.description && (
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Descrição</p>
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{ticket.description}</p>
              </div>
            )}

            {ticket.resolution && (
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Resolução</p>
                <p className="mt-1.5 text-xs leading-relaxed">{ticket.resolution}</p>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  )
}
