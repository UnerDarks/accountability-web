"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Folder, FolderPlus } from "lucide-react"
import { useState } from "react"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (label: string) => void
  parentLabel?: string
}

export function AddFolderDialog({ open, onOpenChange, onAdd, parentLabel }: Props) {
  const [label, setLabel] = useState("")

  const isSubfolder = !!parentLabel

  function handleSubmit() {
    const trimmed = label.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setLabel("")
    onOpenChange(false)
  }

  function handleCancel() {
    setLabel("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm gap-0 overflow-hidden rounded-2xl p-0">
        <DialogHeader className="flex h-14 flex-row items-center border-b border-border px-5">
          <DialogTitle className="font-semibold">
            {isSubfolder ? "Nova Subpasta" : "Nova Pasta"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3 px-5 py-5">
          <div className="flex h-12 w-12 items-center justify-center self-center rounded-full bg-muted">
            {isSubfolder ? (
              <Folder className="h-6 w-6 text-muted-foreground" />
            ) : (
              <FolderPlus className="h-6 w-6 text-muted-foreground" />
            )}
          </div>

          {isSubfolder && (
            <p className="text-center text-xs text-muted-foreground">
              Subpasta dentro de{" "}
              <span className="font-medium text-foreground">{parentLabel}</span>
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium">
              Nome da {isSubfolder ? "subpasta" : "pasta"}
            </Label>
            <Input
              placeholder={isSubfolder ? "Ex: 2024, Janeiro..." : "Ex: Contratos, Recibos..."}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              autoFocus
            />
          </div>
        </div>

        <div className="flex h-14 items-center justify-end gap-2 border-t border-border px-5">
          <Button
            variant="outline"
            className="h-9 rounded-lg px-4 text-sm font-medium"
            onClick={handleCancel}
          >
            Cancelar
          </Button>
          <Button
            className="h-9 rounded-lg px-4 text-sm font-medium"
            disabled={!label.trim()}
            onClick={handleSubmit}
          >
            Criar {isSubfolder ? "Subpasta" : "Pasta"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
