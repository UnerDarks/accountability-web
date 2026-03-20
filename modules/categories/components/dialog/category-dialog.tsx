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
import { Tags } from "lucide-react"
import { useEffect, useState } from "react"
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from "@/modules/categories/hooks/use-category-queries"
import { CategoryRecord } from "@/modules/categories/services/category.service"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  editing?: CategoryRecord | null
}

export function CategoryDialog({ open, onOpenChange, editing }: Props) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  const isEdit = !!editing

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? "")
      setDescription(editing?.description ?? "")
    }
  }, [open, editing])

  const createMutation = useCreateCategoryMutation(close)
  const updateMutation = useUpdateCategoryMutation(close)

  const isPending = createMutation.isPending || updateMutation.isPending
  const isValid = name.trim().length > 0

  function close() {
    onOpenChange(false)
    setTimeout(() => {
      setName("")
      setDescription("")
    }, 300)
  }

  function handleSubmit() {
    if (!isValid) return
    const payload = { name: name.trim(), description: description.trim() || undefined }

    if (isEdit) {
      updateMutation.mutate({ id: editing.id, payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="w-full max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        <DialogHeader className="flex flex-row items-center gap-3 border-b border-border px-5 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Tags size={16} className="text-primary" />
          </div>
          <div>
            <DialogTitle className="text-sm font-semibold leading-none">
              {isEdit ? "Editar Categoria" : "Nova Categoria"}
            </DialogTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {isEdit
                ? "Atualize o nome ou a descrição da categoria."
                : "Crie uma nova categoria para classificar despesas."}
            </p>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-5 py-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">
              Nome <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="Ex: Alimentação, Transporte, Hospedagem..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="text-sm"
              maxLength={150}
              autoFocus
            />
            <p className="text-[10px] text-muted-foreground text-right">{name.length}/150</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">Descrição</label>
            <Textarea
              placeholder="Descreva quando esta categoria deve ser usada (opcional)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="resize-none text-sm"
              maxLength={255}
            />
            <p className="text-[10px] text-muted-foreground text-right">{description.length}/255</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-4">
          <Button variant="outline" size="sm" onClick={close} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={!isValid || isPending}
            className="min-w-[100px]"
          >
            {isPending ? "Salvando..." : isEdit ? "Salvar" : "Criar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
