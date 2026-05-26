"use client"

import { useState } from "react"
import {
  Bell,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  FileCheck,
  FileQuestion,
  FileX,
  Info,
  Loader2,
  MessageSquare,
  ShieldCheck,
  ShieldX,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { NotificationModel, NotificationType } from "@/modules/notifications/model/NotificationModel"
import {
  useNotificationsQuery,
  useUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from "@/modules/notifications/hooks/use-notifications"

// ─── Type config ────────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<NotificationType, {
  icon: React.ElementType
  iconClass: string
  bgClass: string
  label: string
}> = {
  ACCESS_REQUEST_CREATED:          { icon: ShieldCheck,   iconClass: "text-violet-600", bgClass: "bg-violet-50 dark:bg-violet-950/40",  label: "Acesso" },
  ACCESS_REQUEST_APPROVED:         { icon: ShieldCheck,   iconClass: "text-emerald-600", bgClass: "bg-emerald-50 dark:bg-emerald-950/40", label: "Acesso" },
  ACCESS_REQUEST_REJECTED:         { icon: ShieldX,       iconClass: "text-red-600",    bgClass: "bg-red-50 dark:bg-red-950/40",         label: "Acesso" },
  ACCOUNTABILITY_SUBMITTED:        { icon: FileQuestion,  iconClass: "text-amber-600",  bgClass: "bg-amber-50 dark:bg-amber-950/40",     label: "Prestação" },
  ACCOUNTABILITY_APPROVED:         { icon: FileCheck,     iconClass: "text-emerald-600", bgClass: "bg-emerald-50 dark:bg-emerald-950/40", label: "Prestação" },
  ACCOUNTABILITY_REJECTED:         { icon: FileX,         iconClass: "text-red-600",    bgClass: "bg-red-50 dark:bg-red-950/40",         label: "Prestação" },
  ACCOUNTABILITY_RETURNED:         { icon: FileQuestion,  iconClass: "text-orange-600", bgClass: "bg-orange-50 dark:bg-orange-950/40",   label: "Prestação" },
  ACCOUNTABILITY_REPORT_PROCESSED: { icon: FileCheck,     iconClass: "text-sky-600",    bgClass: "bg-sky-50 dark:bg-sky-950/40",         label: "Relatório" },
  SUPPORT_TICKET_ANSWERED:         { icon: MessageSquare, iconClass: "text-pink-600",   bgClass: "bg-pink-50 dark:bg-pink-950/40",       label: "Suporte" },
  SUPPORT_TICKET_CLOSED:           { icon: Check,         iconClass: "text-gray-600",   bgClass: "bg-gray-100 dark:bg-gray-800/40",      label: "Suporte" },
  SYSTEM:                          { icon: Info,          iconClass: "text-blue-600",   bgClass: "bg-blue-50 dark:bg-blue-950/40",       label: "Sistema" },
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  })
}

// ─── Notification card ──────────────────────────────────────────────────────────

function NotifCard({ n, onRead }: { n: NotificationModel; onRead: (id: string) => void }) {
  const router = useRouter()
  const cfg    = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.SYSTEM
  const Icon   = cfg.icon

  function handle() {
    if (!n.read) onRead(n.id)
    if (n.link)  router.push(n.link)
  }

  return (
    <div
      className={cn(
        "flex items-start gap-4 rounded-xl border bg-card px-5 py-4 shadow-sm transition-colors",
        !n.read && "border-primary/20 bg-primary/[0.02]",
      )}
    >
      <div className={cn("mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", cfg.bgClass)}>
        <Icon size={18} className={cfg.iconClass} />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className={cn("text-sm leading-snug", !n.read && "font-semibold")}>{n.title}</p>
          <Badge variant="outline" className="h-4 px-1.5 text-[10px]">{cfg.label}</Badge>
          {!n.read && (
            <span className="h-2 w-2 rounded-full bg-primary" />
          )}
        </div>
        {n.body && <p className="text-xs text-muted-foreground">{n.body}</p>}
        <p className="text-[11px] text-muted-foreground/50">{formatDate(n.createdAt)}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {n.link && (
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={handle}>
            Ver
          </Button>
        )}
        {!n.read && (
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-muted-foreground hover:text-primary"
            onClick={() => onRead(n.id)}
            title="Marcar como lida"
          >
            <Check className="size-3.5" />
          </Button>
        )}
      </div>
    </div>
  )
}

// ─── Page ───────────────────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const [page, setPage] = useState(0)

  const { data,         isLoading  } = useNotificationsQuery(page)
  const { data: unread = 0         } = useUnreadCountQuery()
  const markOne                       = useMarkAsReadMutation()
  const markAll                       = useMarkAllAsReadMutation()

  const notifications = data?.content ?? []
  const totalPages    = data?.totalPages ?? 1

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <Bell className="size-5 text-primary" />
            Notificações
          </h1>
          <p className="text-sm text-muted-foreground">
            {unread > 0
              ? `${unread} notificação${unread !== 1 ? "ões" : ""} não lida${unread !== 1 ? "s" : ""}`
              : "Todas as notificações foram lidas"}
          </p>
        </div>

        {unread > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending}
          >
            {markAll.isPending
              ? <Loader2 className="size-3.5 animate-spin" />
              : <CheckCheck className="size-3.5" />
            }
            Marcar todas como lidas
          </Button>
        )}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-muted-foreground">
          <Bell className="size-10 opacity-20" />
          <p className="text-sm">Nenhuma notificação ainda</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <NotifCard key={n.id} n={n} onRead={(id) => markOne.mutate(id)} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronLeft className="size-4" /> Anterior
          </Button>
          <span className="text-sm text-muted-foreground">
            {page + 1} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={data?.last ?? true}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
