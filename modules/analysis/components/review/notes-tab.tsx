"use client"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { ReviewNoteModel } from "@/modules/analysis/model/ReviewNoteModel"
import { Clock, NotebookPen, Send, Trash2 } from "lucide-react"
import { useState } from "react"

import { User } from "lucide-react"

function fmtTs(ts: string | number | null | undefined) {
  if (!ts) return "—"
  return new Date(ts).toLocaleDateString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  })
}

interface NotesTabProps {
  notes: ReviewNoteModel[] | undefined
  isLoading: boolean
  isReadOnly?: boolean
  onAdd: (content: string) => void
  onDelete: (noteId: string) => void
  isAdding: boolean
  isDeleting: boolean
}

export function NotesTab({
  notes,
  isLoading,
  isReadOnly = false,
  onAdd,
  onDelete,
  isAdding,
  isDeleting,
}: NotesTabProps) {
  const [draft, setDraft] = useState("")

  function handleSubmit() {
    const trimmed = draft.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setDraft("")
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex flex-col gap-5 max-w-2xl">

      {/* Input area */}
      {!isReadOnly && (
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex items-center gap-2">
            <NotebookPen size={13} className="text-muted-foreground" />
            <span className="text-xs font-semibold text-foreground">Nova anotação</span>
            <span className="text-[10px] text-muted-foreground ml-auto">Ctrl+Enter para enviar</span>
          </div>
          <Textarea
            placeholder="Escreva observações sobre a prestação, pontos de atenção, decisões tomadas…"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[90px] resize-none text-sm"
            disabled={isAdding}
          />
          <div className="mt-2.5 flex items-center justify-between">
            <span className={cn(
              "text-[11px]",
              draft.length > 1000 ? "text-red-500" : "text-muted-foreground",
            )}>
              {draft.length}/1000 caracteres
            </span>
            <Button
              size="sm"
              className="h-7 gap-1.5 text-xs"
              onClick={handleSubmit}
              disabled={!draft.trim() || draft.length > 1000 || isAdding}
            >
              <Send size={12} />
              {isAdding ? "Salvando…" : "Adicionar"}
            </Button>
          </div>
        </div>
      )}

      {/* Notes list */}
      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-4 space-y-2">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))
        ) : !notes || notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <NotebookPen size={20} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">Nenhuma anotação ainda</p>
            <p className="text-xs text-muted-foreground">
              {isReadOnly
                ? "Nenhuma observação foi registrada neste ciclo"
                : "Adicione observações sobre a análise desta prestação"}
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              {notes.length} anotaç{notes.length === 1 ? "ão" : "ões"} neste ciclo
            </p>
            {[...notes].reverse().map(note => (
              <div
                key={note.id}
                className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-border/80"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <User size={11} />
                    <span className="font-medium text-foreground">{note.author.username}</span>
                    <span className="text-muted-foreground/60">·</span>
                    <Clock size={11} />
                    <span>{fmtTs(note.createdAt)}</span>
                    {note.updatedAt && note.updatedAt !== note.createdAt && (
                      <span className="text-[10px] italic">(editado)</span>
                    )}
                  </div>
                  {!isReadOnly && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-600"
                      onClick={() => onDelete(note.id)}
                      disabled={isDeleting}
                      title="Excluir anotação"
                    >
                      <Trash2 size={12} />
                    </Button>
                  )}
                </div>
                <p className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
                  {note.content}
                </p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
