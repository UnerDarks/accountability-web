"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ShieldCheck, Search, X, UserCheck, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useUsersNamesQuery } from "@/modules/auth/hook/queries/use-users-names"

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: (approverIds: string[]) => void
  isPending: boolean
  responsibleName?: string
}

export function SelectApproversDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending,
  responsibleName,
}: Props) {
  const { data: users = [] } = useUsersNamesQuery()

  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<{ id: string; name: string }[]>([])

  // Auto-include responsible on open
  useEffect(() => {
    if (!open) {
      setSearch("")
      setSelected([])
      return
    }
    if (responsibleName) {
      const responsible = users.find((u) => u.username === responsibleName)
      if (responsible && !selected.find((s) => s.id === responsible.id)) {
        setSelected([{ id: responsible.id, name: responsible.username }])
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, users])

  const filtered = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) &&
      !selected.find((s) => s.id === u.id)
  )

  function addUser(user: { id: string; username: string }) {
    setSelected((prev) => [...prev, { id: user.id, name: user.username }])
    setSearch("")
  }

  function removeUser(id: string) {
    setSelected((prev) => prev.filter((s) => s.id !== id))
  }

  function handleConfirm() {
    onConfirm(selected.map((s) => s.id))
  }

  function initials(name: string) {
    return name
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Iniciar Fluxo de Aprovação
          </DialogTitle>
          <DialogDescription>
            Selecione os aprovadores. As aprovações ocorrerão na ordem definida.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Approvers selected */}
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Aprovadores selecionados ({selected.length})
            </p>

            {selected.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Nenhum aprovador selecionado
              </div>
            ) : (
              <div className="space-y-2">
                {selected.map((s, idx) => {
                  const isResponsible = s.name === responsibleName
                  return (
                    <div
                      key={s.id}
                      className={cn(
                        "flex items-center justify-between rounded-lg border px-3 py-2",
                        isResponsible
                          ? "border-primary/30 bg-primary/5"
                          : "border-border bg-muted/30"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
                          {idx + 1}
                        </span>
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-[10px]">
                            {initials(s.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{s.name}</span>
                        {isResponsible && (
                          <Badge variant="outline" className="text-[10px] border-primary/40 text-primary py-0 h-4">
                            Responsável
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        onClick={() => removeUser(s.id)}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Search to add users */}
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Adicionar aprovador
            </p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Buscar usuário..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {search && (
              <ScrollArea className="mt-1 max-h-48 rounded-lg border bg-popover shadow-md">
                {filtered.length === 0 ? (
                  <p className="p-3 text-center text-xs text-muted-foreground">
                    Nenhum usuário encontrado
                  </p>
                ) : (
                  <div className="p-1">
                    {filtered.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => addUser(u)}
                        className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
                      >
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-[9px]">
                            {initials(u.username)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{u.username}</span>
                        {u.username === responsibleName && (
                          <Badge variant="outline" className="ml-auto text-[10px] py-0 h-4">
                            Responsável
                          </Badge>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={selected.length === 0 || isPending}
            className="gap-2"
          >
            <UserCheck className="h-4 w-4" />
            {isPending ? "Iniciando…" : `Iniciar com ${selected.length} aprovador${selected.length !== 1 ? "es" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
