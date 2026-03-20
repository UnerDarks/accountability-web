"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { OpenTicketDialog } from "@/modules/help/components/dialog/open-ticket/open-ticket-dialog"
import { TicketCategory, TicketStatus, TicketPriority } from "@/modules/help/services/support.service"
import { useMyTicketsQuery, useTicketStatsQuery } from "@/modules/help/hooks/use-support-queries"
import {
  Plus,
  Ticket,
  CheckCircle2,
  CircleDot,
  ExternalLink,
  Inbox,
  Wrench,
  HelpCircle,
  ClipboardList,
  Lightbulb,
  ShieldCheck,
  MoreHorizontal,
  Clock,
  Mail,
  Phone,
  MessageSquare,
  BookOpen,
  AlertCircle,
  ChevronRight,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { useRouter } from "next/navigation"

/* ───────────────────────────── constants ───────────────────────────── */

const QUICK_ACTIONS: {
  category: TicketCategory
  label: string
  desc: string
  icon: React.ElementType
  iconColor: string
  iconBg: string
}[] = [
  {
    category: "TECHNICAL",
    label: "Problema técnico",
    desc: "Erros, falhas e comportamentos inesperados no sistema",
    icon: Wrench,
    iconColor: "text-red-600 dark:text-red-400",
    iconBg: "bg-red-50 dark:bg-red-950/40",
  },
  {
    category: "QUESTION",
    label: "Dúvida",
    desc: "Não sei como usar uma funcionalidade ou processo",
    icon: HelpCircle,
    iconColor: "text-blue-600 dark:text-blue-400",
    iconBg: "bg-blue-50 dark:bg-blue-950/40",
  },
  {
    category: "REQUEST",
    label: "Solicitação",
    desc: "Pedidos de acesso, instalação de software ou configurações",
    icon: ClipboardList,
    iconColor: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-50 dark:bg-violet-950/40",
  },
  {
    category: "SUGGESTION",
    label: "Sugestão",
    desc: "Ideia de melhoria ou nova funcionalidade para o sistema",
    icon: Lightbulb,
    iconColor: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-50 dark:bg-amber-950/40",
  },
  {
    category: "ACCESS",
    label: "Acesso / Permissão",
    desc: "Solicitar ou ajustar permissões de acesso ao sistema",
    icon: ShieldCheck,
    iconColor: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
  },
  {
    category: "OTHER",
    label: "Outro",
    desc: "Qualquer outro tipo de solicitação não listada acima",
    icon: MoreHorizontal,
    iconColor: "text-gray-600 dark:text-gray-400",
    iconBg: "bg-gray-100 dark:bg-gray-800/40",
  },
]

const SLA_ITEMS = [
  {
    priority: "Urgente",
    sla: "Até 2 horas",
    desc: "Sistema completamente parado",
    dot: "bg-red-500",
    badge: "border-red-200 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
  },
  {
    priority: "Alta",
    sla: "Até 8 horas",
    desc: "Bloqueia o trabalho",
    dot: "bg-orange-500",
    badge: "border-orange-200 bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400",
  },
  {
    priority: "Média",
    sla: "Até 2 dias úteis",
    desc: "Impacto moderado",
    dot: "bg-amber-500",
    badge: "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400",
  },
  {
    priority: "Baixa",
    sla: "Até 5 dias úteis",
    desc: "Sem urgência imediata",
    dot: "bg-emerald-500",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400",
  },
]

const TICKET_STATUS: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  OPEN: {
    label: "Aberto",
    className:
      "border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  IN_PROGRESS: {
    label: "Em andamento",
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  RESOLVED: {
    label: "Resolvido",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  CLOSED: {
    label: "Encerrado",
    className:
      "border-gray-200 bg-gray-50 text-gray-500 dark:bg-gray-800/30 dark:text-gray-400",
    dot: "bg-gray-400",
  },
}

const CATEGORY_LABEL: Record<string, string> = {
  TECHNICAL: "Problema técnico",
  QUESTION: "Dúvida",
  REQUEST: "Solicitação",
  SUGGESTION: "Sugestão",
  ACCESS: "Acesso",
  OTHER: "Outro",
}

const TICKET_PRIORITY: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  LOW: {
    label: "Baixa",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  MEDIUM: {
    label: "Média",
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  HIGH: {
    label: "Alta",
    className:
      "border-orange-200 bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400",
    dot: "bg-orange-500",
  },
  URGENT: {
    label: "Urgente",
    className:
      "border-red-200 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
    dot: "bg-red-500",
  },
}

const FAQ_ITEMS = [
  {
    id: "1",
    question: "Como solicito acesso a um módulo ou funcionalidade do sistema?",
    answer:
      'Abra um chamado do tipo "Acesso / Permissão" descrevendo qual módulo ou permissão você precisa e o motivo. Um analista de TI analisará a solicitação e, após aprovação do seu gestor, configurará o acesso em até 2 dias úteis.',
  },
  {
    id: "2",
    question: "Minha conta está bloqueada ou não consigo fazer login. O que faço?",
    answer:
      'Abra um chamado com prioridade Alta do tipo "Problema técnico". Informe seu e-mail corporativo e o horário aproximado em que o problema começou. A equipe de TI desbloqueará o acesso e redefinirá a senha se necessário. Para situações urgentes, use o contato direto pelo Teams ou telefone.',
  },
  {
    id: "3",
    question: "Como reporto lentidão ou instabilidade no sistema?",
    answer:
      'Abra um chamado do tipo "Problema técnico" com prioridade Alta. Descreva: o módulo afetado, horário aproximado do início, quantas pessoas estão sendo impactadas e o que tentou fazer. Prints de tela ou gravações ajudam muito no diagnóstico.',
  },
  {
    id: "4",
    question: "Posso solicitar instalação de um software ou ferramenta?",
    answer:
      'Sim. Abra um chamado do tipo "Solicitação" descrevendo o software, a versão necessária e a justificativa de uso. A TI avaliará a compatibilidade e segurança antes de aprovar. Softwares licenciados pela empresa são instalados sem custo adicional.',
  },
  {
    id: "5",
    question: "Qual o horário de atendimento da equipe de suporte?",
    answer:
      "O atendimento padrão é de segunda a sexta, das 08h às 18h. Para chamados urgentes fora desse horário, entre em contato pelo canal de emergência no Teams. Chamados abertos fora do horário serão atendidos no próximo dia útil, exceto urgentes.",
  },
  {
    id: "6",
    question: "Como acompanho o andamento do meu chamado?",
    answer:
      'Na seção "Meus Chamados" desta página você consegue ver o status de todos os seus chamados. Você também receberá notificações por e-mail a cada atualização. Caso precise de mais informações, cite o número do protocolo ao entrar em contato.',
  },
]

/* ───────────────────────────── component ───────────────────────────── */

export default function HelpPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<TicketCategory | undefined>()

  const router = useRouter()
  const { data: stats, isLoading: statsLoading } = useTicketStatsQuery()
  const { data: tickets, isLoading: ticketsLoading } = useMyTicketsQuery()

  function openWithCategory(category: TicketCategory) {
    setSelectedCategory(category)
    setDialogOpen(true)
  }

  function openBlank() {
    setSelectedCategory(undefined)
    setDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Suporte TI</h1>
          <p className="text-sm text-muted-foreground">
            Abra chamados, acompanhe solicitações e encontre respostas para dúvidas técnicas.
          </p>
        </div>
        <Button onClick={openBlank} size="sm" className="gap-2">
          <Plus className="size-4" />
          Novo Chamado
        </Button>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950/40">
            <Ticket size={14} className="text-blue-600" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Abertos</p>
            {statsLoading ? (
              <Skeleton className="mt-1 h-6 w-8" />
            ) : (
              <p className="text-xl font-semibold leading-tight">{stats?.open ?? 0}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/40">
            <Clock size={14} className="text-amber-600" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Em andamento</p>
            {statsLoading ? (
              <Skeleton className="mt-1 h-6 w-8" />
            ) : (
              <p className="text-xl font-semibold leading-tight">{stats?.inProgress ?? 0}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/40">
            <CheckCircle2 size={14} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Resolvidos (mês)</p>
            {statsLoading ? (
              <Skeleton className="mt-1 h-6 w-8" />
            ) : (
              <p className="text-xl font-semibold leading-tight">{stats?.resolvedThisMonth ?? 0}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/40">
            <CircleDot size={14} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Status</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Operacional
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div>
        <p className="mb-3 text-sm font-medium">Sobre o que você precisa de ajuda?</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.category}
              type="button"
              onClick={() => openWithCategory(action.category)}
              className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5"
            >
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg",
                  action.iconBg,
                )}
              >
                <action.icon size={16} className={action.iconColor} />
              </div>
              <div>
                <p className="text-xs font-medium leading-snug">{action.label}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground leading-snug line-clamp-2">
                  {action.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Meus Chamados ── */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Ticket size={15} className="text-muted-foreground" />
            <h2 className="text-sm font-medium">Meus chamados</h2>
            {tickets && tickets.length > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
                {tickets.length}
              </span>
            )}
          </div>
        </div>

        {/* Table header */}
        <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_120px] gap-4 border-b border-border bg-muted/30 px-5 py-2.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:grid">
          <span>Assunto</span>
          <span>Tipo</span>
          <span>Prioridade</span>
          <span>Status</span>
          <span>Aberto em</span>
        </div>

        {ticketsLoading && (
          <div className="space-y-0 divide-y divide-border">
            {[1, 2, 3].map((i) => (
              <div key={i} className="grid grid-cols-[1.5fr_1fr_1fr_1fr_120px] gap-4 px-5 py-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        )}

        {!ticketsLoading && tickets && tickets.length > 0 && (
          <div className="divide-y divide-border">
            {tickets.map((ticket) => {
              const status = TICKET_STATUS[ticket.status]
              const priority = TICKET_PRIORITY[ticket.priority]
              const category = CATEGORY_LABEL[ticket.category]
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => router.push(`/app/help/${ticket.id}`)}
                  className="grid w-full cursor-pointer grid-cols-1 gap-2 px-5 py-3.5 text-left text-sm transition-colors hover:bg-muted/40 sm:grid-cols-[1.5fr_1fr_1fr_1fr_120px_32px] sm:items-center sm:gap-4"
                >
                  <div>
                    <p className="font-medium leading-snug line-clamp-1">{ticket.subject}</p>
                    <p className="text-[11px] text-muted-foreground">{ticket.protocol}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{category}</span>
                  <span
                    className={cn(
                      "inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                      priority.className,
                    )}
                  >
                    <span className={cn("size-1.5 rounded-full", priority.dot)} />
                    {priority.label}
                  </span>
                  <span
                    className={cn(
                      "inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                      status.className,
                    )}
                  >
                    <span className={cn("size-1.5 rounded-full", status.dot)} />
                    {status.label}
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

        {!ticketsLoading && (!tickets || tickets.length === 0) && (
          <div className="flex flex-col items-center justify-center gap-2.5 px-5 py-14 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted">
              <Inbox size={20} className="text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">Nenhum chamado aberto</p>
              <p className="mt-0.5 text-xs text-muted-foreground max-w-[220px]">
                Seus chamados de suporte aparecerão aqui com o status e protocolo.
              </p>
            </div>
            <Button size="sm" variant="outline" className="mt-1 gap-1.5 text-xs" onClick={openBlank}>
              <Plus size={13} />
              Abrir primeiro chamado
            </Button>
          </div>
        )}
      </div>

      {/* ── Bottom Row: FAQ + Contact + SLA ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
        {/* FAQ */}
        <div className="rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-2 border-b border-border px-5 py-4">
            <BookOpen size={15} className="text-muted-foreground" />
            <h2 className="text-sm font-medium">Perguntas frequentes</h2>
          </div>
          <div className="px-5">
            <Accordion type="single" collapsible className="w-full">
              {FAQ_ITEMS.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger className="py-4 text-left text-sm font-normal hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
          <div className="border-t border-border px-5 py-3.5">
            <p className="text-xs text-muted-foreground">
              Não encontrou o que precisava?{" "}
              <button
                onClick={openBlank}
                className="font-medium text-primary hover:underline"
              >
                Abra um chamado
              </button>{" "}
              e nossa equipe responde em breve.
            </p>
          </div>
        </div>

        {/* Right: Contact + SLA */}
        <div className="flex flex-col gap-4">
          {/* Contato */}
          <div className="rounded-xl border border-border bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <MessageSquare size={15} className="text-muted-foreground" />
              <h2 className="text-sm font-medium">Contato direto</h2>
            </div>
            <div className="divide-y divide-border">
              <a
                href="mailto:ti@domanitech.com"
                className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/50 group"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/30">
                  <Mail size={14} className="text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium">E-mail</p>
                  <p className="text-[11px] text-muted-foreground truncate">ti@domanitech.com</p>
                </div>
                <ExternalLink size={11} className="shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>

              <div className="flex items-center gap-3 px-5 py-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                  <Phone size={14} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-medium">Telefone ramal</p>
                  <p className="text-[11px] text-muted-foreground">Ramal 2100 — TI</p>
                </div>
              </div>

              <div className="flex items-center gap-3 px-5 py-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-950/30">
                  <MessageSquare size={14} className="text-violet-600" />
                </div>
                <div>
                  <p className="text-xs font-medium">Microsoft Teams</p>
                  <p className="text-[11px] text-muted-foreground">Canal: Suporte TI</p>
                </div>
              </div>
            </div>
            <div className="border-t border-border px-5 py-3">
              <div className="flex items-center gap-1.5">
                <Clock size={11} className="text-muted-foreground shrink-0" />
                <p className="text-[11px] text-muted-foreground">
                  Atendimento: seg – sex, 08h – 18h
                </p>
              </div>
            </div>
          </div>

          {/* SLA */}
          <div className="rounded-xl border border-border bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <AlertCircle size={15} className="text-muted-foreground" />
              <h2 className="text-sm font-medium">Tempo de resposta (SLA)</h2>
            </div>
            <div className="divide-y divide-border">
              {SLA_ITEMS.map((item) => (
                <div
                  key={item.priority}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div className="flex items-center gap-2">
                    <span className={cn("size-2 rounded-full shrink-0", item.dot)} />
                    <div>
                      <p className="text-xs font-medium">{item.priority}</p>
                      <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap",
                      item.badge,
                    )}
                  >
                    {item.sla}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <OpenTicketDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        defaultCategory={selectedCategory}
        onSuccess={() => {
          // future: invalidate tickets query
        }}
      />
    </div>
  )
}
