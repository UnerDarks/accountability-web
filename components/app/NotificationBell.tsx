"use client"

import {
  Bell,
  Check,
  CheckCheck,
  ChevronRight,
  Info,
  ShieldCheck,
  ShieldX,
  FileCheck,
  FileX,
  FileQuestion,
  MessageSquare,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { NotificationModel, NotificationType } from "@/modules/notifications/model/NotificationModel"
import {
  useUnreadCountQuery,
  useNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from "@/modules/notifications/hooks/use-notifications"

// ─── Icon per type ──────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<NotificationType, {
  icon: React.ElementType
  iconClass: string
  bgClass: string
}> = {
  ACCESS_REQUEST_CREATED:          { icon: ShieldCheck,    iconClass: "text-violet-600", bgClass: "bg-violet-50 dark:bg-violet-950/40" },
  ACCESS_REQUEST_APPROVED:         { icon: ShieldCheck,    iconClass: "text-emerald-600", bgClass: "bg-emerald-50 dark:bg-emerald-950/40" },
  ACCESS_REQUEST_REJECTED:         { icon: ShieldX,        iconClass: "text-red-600",    bgClass: "bg-red-50 dark:bg-red-950/40" },
  ACCOUNTABILITY_SUBMITTED:        { icon: FileQuestion,   iconClass: "text-amber-600",  bgClass: "bg-amber-50 dark:bg-amber-950/40" },
  ACCOUNTABILITY_APPROVED:         { icon: FileCheck,      iconClass: "text-emerald-600", bgClass: "bg-emerald-50 dark:bg-emerald-950/40" },
  ACCOUNTABILITY_REJECTED:         { icon: FileX,          iconClass: "text-red-600",    bgClass: "bg-red-50 dark:bg-red-950/40" },
  ACCOUNTABILITY_RETURNED:         { icon: FileQuestion,   iconClass: "text-orange-600", bgClass: "bg-orange-50 dark:bg-orange-950/40" },
  ACCOUNTABILITY_REPORT_PROCESSED: { icon: FileCheck,      iconClass: "text-sky-600",    bgClass: "bg-sky-50 dark:bg-sky-950/40" },
  SUPPORT_TICKET_ANSWERED:         { icon: MessageSquare,  iconClass: "text-pink-600",   bgClass: "bg-pink-50 dark:bg-pink-950/40" },
  SUPPORT_TICKET_CLOSED:           { icon: Check,          iconClass: "text-gray-600",   bgClass: "bg-gray-100 dark:bg-gray-800/40" },
  SYSTEM:                          { icon: Info,           iconClass: "text-blue-600",   bgClass: "bg-blue-50 dark:bg-blue-950/40" },
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1)  return "agora"
  if (mins < 60) return `${mins}min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7)  return `${days}d`
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
}

// ─── Single row ─────────────────────────────────────────────────────────────────

function NotifRow({ n, onRead }: { n: NotificationModel; onRead: (id: string) => void }) {
  const router    = useRouter()
  const cfg       = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.SYSTEM
  const Icon      = cfg.icon

  function handle() {
    if (!n.read) onRead(n.id)
    if (n.link)  router.push(n.link)
  }

  return (
    <button
      type="button"
      onClick={handle}
      className={cn(
        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50",
        !n.read && "bg-primary/[0.03]",
      )}
    >
      <div className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", cfg.bgClass)}>
        <Icon size={15} className={cfg.iconClass} />
      </div>

      <div className="min-w-0 flex-1">
        <p className={cn("text-sm leading-snug", !n.read && "font-semibold")}>
          {n.title}
        </p>
        {n.body && (
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.body}</p>
        )}
        <p className="mt-1 text-[10px] text-muted-foreground/60">{timeAgo(n.createdAt)}</p>
      </div>

      {!n.read && (
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
      )}
    </button>
  )
}

// ─── Bell ───────────────────────────────────────────────────────────────────────

export function NotificationBell() {
  const { data: unread = 0 }                = useUnreadCountQuery()
  const { data: page, isLoading }           = useNotificationsQuery(0)
  const markOne                             = useMarkAsReadMutation()
  const markAll                             = useMarkAllAsReadMutation()

  const notifications = page?.content ?? []

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="icon" className="relative" />}>
        <Bell className="size-5" />
        {unread > 0 && (
          <span className={cn(
            "absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center",
            "rounded-full bg-primary text-[9px] font-bold text-primary-foreground",
          )}>
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-96 p-0 shadow-lg" sideOffset={8}>
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-muted-foreground" />
            <p className="text-sm font-semibold">Notificações</p>
            {unread > 0 && (
              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                {unread} nova{unread !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {unread > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs text-muted-foreground"
              onClick={() => markAll.mutate()}
              disabled={markAll.isPending}
            >
              {markAll.isPending
                ? <Loader2 className="size-3 animate-spin" />
                : <CheckCheck className="size-3" />
              }
              Marcar todas como lidas
            </Button>
          )}
        </div>

        {/* List */}
        <div className="max-h-[400px] overflow-y-auto divide-y divide-border/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
              <Bell className="size-8 opacity-20" />
              <p className="text-sm">Nenhuma notificação</p>
            </div>
          ) : (
            notifications.slice(0, 8).map((n) => (
              <NotifRow key={n.id} n={n} onRead={(id) => markOne.mutate(id)} />
            ))
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t px-4 py-2.5">
            <Link
              href="/app/notifications"
              className="flex items-center justify-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Ver todas as notificações
              <ChevronRight className="size-3" />
            </Link>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
