"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Ticket } from "lucide-react"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { TicketCategory, TicketPriority } from "@/modules/help/services/support.service"
import { useCreateTicketMutation } from "@/modules/help/hooks/use-support-queries"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultCategory?: TicketCategory
  onSuccess?: () => void
}

const CATEGORIES: { value: TicketCategory; label: string }[] = [
  { value: "TECHNICAL", label: "Problema técnico" },
  { value: "QUESTION", label: "Dúvida de uso" },
  { value: "REQUEST", label: "Solicitação" },
  { value: "SUGGESTION", label: "Sugestão de melhoria" },
  { value: "ACCESS", label: "Acesso / Permissão" },
  { value: "OTHER", label: "Outro" },
]

const PRIORITIES: {
  value: TicketPriority
  label: string
  desc: string
  ring: string
  bg: string
  dot: string
  text: string
}[] = [
  {
    value: "LOW",
    label: "Baixa",
    desc: "Sem urgência imediata",
    ring: "border-emerald-300 dark:border-emerald-700",
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
    dot: "bg-emerald-500",
    text: "text-emerald-700 dark:text-emerald-400",
  },
  {
    value: "MEDIUM",
    label: "Média",
    desc: "Impacto moderado",
    ring: "border-amber-300 dark:border-amber-600",
    bg: "bg-amber-50 dark:bg-amber-950/40",
    dot: "bg-amber-500",
    text: "text-amber-700 dark:text-amber-400",
  },
  {
    value: "HIGH",
    label: "Alta",
    desc: "Bloqueia meu trabalho",
    ring: "border-orange-300 dark:border-orange-700",
    bg: "bg-orange-50 dark:bg-orange-950/40",
    dot: "bg-orange-500",
    text: "text-orange-700 dark:text-orange-400",
  },
  {
    value: "URGENT",
    label: "Urgente",
    desc: "Sistema parado",
    ring: "border-red-300 dark:border-red-700",
    bg: "bg-red-50 dark:bg-red-950/40",
    dot: "bg-red-500",
    text: "text-red-700 dark:text-red-400",
  },
]

export function OpenTicketDialog({ open, onOpenChange, defaultCategory, onSuccess }: Props) {
  const [subject, setSubject] = useState("")
  const [category, setCategory] = useState<TicketCategory | "">(defaultCategory ?? "")
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM")
  const [description, setDescription] = useState("")

  useEffect(() => {
    if (open && defaultCategory) {
      setCategory(defaultCategory)
    }
  }, [open, defaultCategory])

  const mutation = useCreateTicketMutation(() => {
    onSuccess?.()
    handleClose()
  })

  function handleClose() {
    onOpenChange(false)
    setTimeout(() => {
      setSubject("")
      setCategory(defaultCategory ?? "")
      setPriority("MEDIUM")
      setDescription("")
    }, 300)
  }

  const isValid =
    subject.trim().length > 0 &&
    category !== "" &&
    description.trim().length >= 10

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-lg gap-0 overflow-hidden rounded-2xl p-0">
        <DialogHeader className="flex flex-row items-center gap-3 border-b border-border px-5 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Ticket size={16} className="text-primary" />
          </div>
          <div>
            <DialogTitle className="text-sm font-semibold leading-none">
              Abrir Chamado
            </DialogTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Registre sua solicitação para análise e acompanhamento pelo time de TI.
            </p>
          </div>
        </DialogHeader>

        <div className="flex max-h-[72vh] flex-col overflow-y-auto px-5 py-5">
          <div className="space-y-4">
            {/* Subject */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium">
                Assunto <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="Descreva brevemente o problema ou solicitação..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="text-sm"
              />
            </div>

            {/* Category + Priority side by side */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Tipo <span className="text-destructive">*</span>
                </label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as TicketCategory)}
                >
                  <SelectTrigger className="text-sm w-full">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value} className="text-sm">
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Prioridade</label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as TicketPriority)}
                >
                  <SelectTrigger className="text-sm w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p.value} value={p.value} className="text-sm">
                        <div className="flex items-center gap-2">
                          <span className={cn("size-2 rounded-full shrink-0", p.dot)} />
                          {p.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Priority visual context */}
            {priority && (
              <div
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs",
                  PRIORITIES.find((p) => p.value === priority)?.ring,
                  PRIORITIES.find((p) => p.value === priority)?.bg,
                  PRIORITIES.find((p) => p.value === priority)?.text,
                )}
              >
                <span
                  className={cn(
                    "size-2 rounded-full shrink-0",
                    PRIORITIES.find((p) => p.value === priority)?.dot,
                  )}
                />
                <span className="font-medium">
                  {PRIORITIES.find((p) => p.value === priority)?.label}
                </span>
                <span className="text-muted-foreground">—</span>
                <span className="text-muted-foreground">
                  {priority === "LOW" && "Prazo: até 5 dias úteis"}
                  {priority === "MEDIUM" && "Prazo: até 2 dias úteis"}
                  {priority === "HIGH" && "Prazo: até 8 horas"}
                  {priority === "URGENT" && "Prazo: até 2 horas"}
                </span>
              </div>
            )}

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium">
                Descrição <span className="text-destructive">*</span>
              </label>
              <Textarea
                placeholder="Descreva detalhadamente: o que aconteceu, passos para reproduzir, o que era esperado e qual o impacto..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="resize-none text-sm"
              />
              <p className="text-[10px] text-muted-foreground">
                Quanto mais detalhes, mais rápido conseguimos resolver.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border px-5 py-4">
          <p className="text-[10px] text-muted-foreground">
            Você receberá atualizações por e-mail.
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={mutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              size="sm"
              onClick={() => mutation.mutate({ subject, category: category as TicketCategory, priority, description })}
              disabled={!isValid || mutation.isPending}
              className="min-w-[120px]"
            >
              {mutation.isPending ? "Enviando..." : "Abrir Chamado"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
