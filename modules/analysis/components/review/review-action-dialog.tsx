"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { AlertTriangle, CheckCircle2, Loader2, RotateCcw, XCircle } from "lucide-react"
import { useState } from "react"

type ActionType = "complete" | "return" | "reject"

const ACTION_CONFIG = {
  complete: {
    icon: <CheckCircle2 size={16} className="text-green-600" />,
    bg: "bg-green-500/10",
    title: "Completar Análise",
    description: "A prestação será encaminhada para aprovação dos responsáveis.",
    requiresComment: false,
    confirmLabel: "Completar Análise",
    confirmClass: "bg-green-600 hover:bg-green-700 text-white",
  },
  return: {
    icon: <RotateCcw size={16} className="text-amber-600" />,
    bg: "bg-amber-500/10",
    title: "Devolver para Ajuste",
    description: "O colaborador será notificado e deverá corrigir as pendências antes de reenviar.",
    requiresComment: true,
    confirmLabel: "Devolver",
    confirmClass: "bg-amber-600 hover:bg-amber-700 text-white",
  },
  reject: {
    icon: <XCircle size={16} className="text-red-600" />,
    bg: "bg-red-500/10",
    title: "Rejeitar Prestação",
    description: "A prestação será rejeitada definitivamente. Esta ação não pode ser desfeita.",
    requiresComment: true,
    confirmLabel: "Rejeitar",
    confirmClass: "bg-red-600 hover:bg-red-700 text-white",
  },
}

interface Props {
  action: ActionType | null
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: (comment: string) => void
  isPending: boolean
}

export function ReviewActionDialog({ action, open, onOpenChange, onConfirm, isPending }: Props) {
  const [comment, setComment] = useState("")

  if (!action) return null
  const cfg = ACTION_CONFIG[action]

  function handleConfirm() {
    if (cfg.requiresComment && !comment.trim()) return
    onConfirm(comment)
  }

  function handleClose(v: boolean) {
    if (!v) setComment("")
    onOpenChange(v)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 md:max-w-md">
        <DialogHeader className="flex h-14 flex-row items-center gap-3 border-b border-border px-5">
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.bg}`}>
            {cfg.icon}
          </div>
          <DialogTitle className="text-base font-semibold">{cfg.title}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 p-5">
          <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <p className="text-xs leading-relaxed text-amber-800">{cfg.description}</p>
          </div>

          {cfg.requiresComment && (
            <div className="space-y-1.5">
              <Label className="text-xs">Justificativa *</Label>
              <Textarea
                placeholder="Explique o motivo detalhadamente…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                maxLength={500}
                className="resize-none text-sm"
              />
              <p className="text-right text-[10px] text-muted-foreground">{comment.length}/500</p>
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-border px-5 py-3">
          <Button variant="ghost" size="sm" onClick={() => handleClose(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            size="sm"
            onClick={handleConfirm}
            disabled={(cfg.requiresComment && !comment.trim()) || isPending}
            className={`min-w-28 ${cfg.confirmClass}`}
          >
            {isPending ? <><Loader2 size={13} className="animate-spin" /> Aguarde…</> : cfg.confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
