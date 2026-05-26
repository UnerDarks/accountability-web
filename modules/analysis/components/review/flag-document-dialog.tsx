"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"
import { Flag, Loader2 } from "lucide-react"
import { useState } from "react"

const FLAG_TYPES = [
  { value: "VALOR_DIVERGENTE",    label: "Valor Divergente" },
  { value: "DOCUMENTO_ILEGIVEL",  label: "Documento Ilegível" },
  { value: "DADOS_INCOMPLETOS",   label: "Dados Incompletos" },
  { value: "DUPLICADO",           label: "Duplicado" },
  { value: "DOCUMENTO_INCORRETO", label: "Documento Incorreto" },
  { value: "OUTROS",              label: "Outros" },
]

const SEVERITIES = [
  { value: "LOW",    label: "Baixa" },
  { value: "MEDIUM", label: "Média" },
  { value: "HIGH",   label: "Alta" },
  { value: "URGENT", label: "Urgente" },
]

interface Props {
  document: DocumentReviewModel | null
  open: boolean
  onOpenChange: (v: boolean) => void
  onSubmit: (flagType: string, serverty: string, note: string) => void
  isPending: boolean
}

export function FlagDocumentDialog({ document, open, onOpenChange, onSubmit, isPending }: Props) {
  const [flagType, setFlagType] = useState("")
  const [serverty, setServerty] = useState("MEDIUM")
  const [note, setNote] = useState("")

  function handleSubmit() {
    if (!flagType) return
    onSubmit(flagType, serverty, note)
  }

  function handleClose(v: boolean) {
    if (!v) { setFlagType(""); setNote(""); setServerty("MEDIUM") }
    onOpenChange(v)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 md:max-w-md">
        <DialogHeader className="flex h-14 flex-row items-center gap-3 border-b border-border px-5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-500/10">
            <Flag size={15} className="text-red-600" />
          </div>
          <div>
            <DialogTitle className="text-base font-semibold">Adicionar Flag</DialogTitle>
            {document && <p className="text-xs text-muted-foreground truncate max-w-60">{document.fileName}</p>}
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 p-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Tipo de problema *</Label>
              <Select value={flagType} onValueChange={(v) => v !== null && setFlagType(v)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Selecione…" />
                </SelectTrigger>
                <SelectContent>
                  {FLAG_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Severidade *</Label>
              <Select value={serverty} onValueChange={(v) => v !== null && setServerty(v)}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Observação</Label>
            <Textarea
              placeholder="Descreva a incoerência encontrada…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={500}
              className="resize-none text-sm"
            />
            <p className="text-right text-[10px] text-muted-foreground">{note.length}/500</p>
          </div>
        </div>

        <DialogFooter className="border-t border-border px-5 py-3">
          <Button variant="ghost" size="sm" onClick={() => handleClose(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={!flagType || isPending} className="min-w-24">
            {isPending ? <><Loader2 size={13} className="animate-spin" /> Salvando…</> : "Confirmar Flag"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
