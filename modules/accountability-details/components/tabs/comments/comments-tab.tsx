"use client"

import { useEffect, useRef, useState } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { Send } from "lucide-react"
import type { AccountabilityCommentModel } from "@/modules/accountability-details/model/AccountabilityCommentModel"
import type { HistoryActor } from "@/modules/accountability-details/model/AccountabilityHistoricModel"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const ACTOR_BADGE: Record<HistoryActor, string> = {
  Sistema:   "border-border bg-muted text-muted-foreground",
  Usuário:   "border-blue-200 bg-blue-50 text-blue-700",
  Revisor:   "border-indigo-200 bg-indigo-50 text-indigo-700",
  Aprovador: "border-purple-200 bg-purple-50 text-purple-700",
}

const ACTOR_AVATAR: Record<HistoryActor, string> = {
  Sistema:   "bg-muted text-muted-foreground",
  Usuário:   "bg-blue-100 text-blue-700",
  Revisor:   "bg-indigo-100 text-indigo-700",
  Aprovador: "bg-purple-100 text-purple-700",
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0] ?? "")
    .join("")
    .toUpperCase()
}

function formatDate(ts: number): string {
  if (!ts) return "—"
  const now   = Date.now()
  const diff  = now - ts
  const mins  = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days  = Math.floor(diff / 86_400_000)

  if (mins  < 1)  return "agora"
  if (mins  < 60) return `${mins}min atrás`
  if (hours < 24) return `${hours}h atrás`
  if (days  < 7)  return `${days}d atrás`

  return new Date(ts).toLocaleDateString("pt-BR", {
    day: "numeric", month: "short", year: "numeric",
  })
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface CommentsTabProps {
  comments: AccountabilityCommentModel[]
  isLoading: boolean
  isError: boolean
  isSending: boolean
  onSend: (content: string) => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CommentsTab({
  comments,
  isLoading,
  isError,
  isSending,
  onSend,
}: CommentsTabProps) {
  const [draft, setDraft]   = useState("")
  const bottomRef           = useRef<HTMLDivElement>(null)

  // Scroll para o final quando chegar nova mensagem
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [comments.length])

  function handleSend() {
    const trimmed = draft.trim()
    if (!trimmed || isSending) return
    onSend(trimmed)
    setDraft("")
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Ctrl+Enter ou Cmd+Enter para enviar
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex h-[520px] flex-col border border-border bg-card">

      {/* ── Lista ─────────────────────────────────────────────────────── */}
      <ScrollArea className="flex-1 px-4 py-3">

        {/* Loading */}
        {isLoading && (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((k) => (
              <div key={k} className="flex gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-10 w-64 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <p className="py-6 text-center text-sm text-red-500">
            Erro ao carregar comentários.
          </p>
        )}

        {/* Empty */}
        {!isLoading && !isError && comments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <Send size={18} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">Nenhum comentário ainda</p>
            <p className="text-xs text-muted-foreground">
              Seja o primeiro a comentar nesta prestação.
            </p>
          </div>
        )}

        {/* Comments */}
        {!isLoading && !isError && comments.map((comment) => {
          const role = (comment.authorRole ?? "Usuário") as HistoryActor

          return (
            <div key={comment.id} className="group mb-5 flex gap-3">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback
                  className={cn("text-xs font-medium", ACTOR_AVATAR[role])}
                >
                  {getInitials(comment.authorName)}
                </AvatarFallback>
              </Avatar>

              <div className="flex flex-col gap-1">
                {/* Header */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium leading-none">
                    {comment.authorName}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn("text-[10px] font-medium", ACTOR_BADGE[role])}
                  >
                    {role}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground transition-opacity">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>

                {/* Bubble */}
                <div className="max-w-lg rounded-xl rounded-tl-sm border border-border bg-muted/40 px-3.5 py-2.5">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                    {comment.content}
                  </p>
                </div>
              </div>
            </div>
          )
        })}

        <div ref={bottomRef} />
      </ScrollArea>

      {/* ── Input ─────────────────────────────────────────────────────── */}
      <div className="border-t border-border bg-background px-4 py-3">
        <div className="flex gap-2">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escreva um comentário… (Ctrl+Enter para enviar)"
            className="min-h-[40px] max-h-[120px] flex-1 resize-none text-sm"
            disabled={isSending}
            rows={1}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!draft.trim() || isSending}
            className="h-10 w-10 shrink-0"
          >
            <Send size={15} />
          </Button>
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground">
          Ctrl+Enter para enviar · Comentários não podem ser editados ou excluídos
        </p>
      </div>
    </div>
  )
}
