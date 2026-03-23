"use client"

import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AccountabilityModel, AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import { Search, CheckCircle2, X } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

const STATUS_FILTERS: { label: string; value: AccountabilityStatus | "all" }[] = [
  { label: "Todos",         value: "all" },
  { label: "Aprovados",     value: "APPROVED" },
  { label: "Em análise",    value: "UNDER_REVIEW" },
  { label: "Enviados",      value: "SUBMITTED" },
  { label: "Rascunho",      value: "DRAFT" },
]

const STATUS_COLORS: Record<string, string> = {
  APPROVED:             "bg-green-100 text-green-700 border-green-200",
  REJECTED:             "bg-red-100 text-red-700 border-red-200",
  SUBMITTED:            "bg-blue-100 text-blue-700 border-blue-200",
  UNDER_REVIEW:         "bg-yellow-100 text-yellow-700 border-yellow-200",
  DRAFT:                "bg-gray-100 text-gray-600 border-gray-200",
  ADJUSTMENT_REQUESTED: "bg-orange-100 text-orange-700 border-orange-200",
  READY_FOR_APPROVAL:   "bg-purple-100 text-purple-700 border-purple-200",
  RESUBMITTED:          "bg-cyan-100 text-cyan-700 border-cyan-200",
  CANCELLED:            "bg-gray-100 text-gray-400 border-gray-200",
}

const fmt = (v: number) =>
  (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

const fmtDate = (v: number) => {
  if (!v) return ""
  try { return format(new Date(v), "MM/yyyy") } catch { return "" }
}

interface Props {
  accountabilities: AccountabilityModel[]
  selected: AccountabilityModel | null
  onSelect: (acc: AccountabilityModel) => void
}

export function AccountabilityPicker({ accountabilities, selected, onSelect }: Props) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<AccountabilityStatus | "all">("all")

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return accountabilities.filter((a) => {
      const matchStatus = statusFilter === "all" || a.status === statusFilter
      const matchSearch = !q ||
        a.code?.toLowerCase().includes(q) ||
        a.title?.toLowerCase().includes(q) ||
        a.username?.toLowerCase().includes(q)
      return matchStatus && matchSearch
    })
  }, [accountabilities, search, statusFilter])

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input
          className="pl-8 pr-8"
          placeholder="Buscar por código, título ou responsável..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
            onClick={() => setSearch("")}
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Status filters */}
      <div className="flex gap-1.5 flex-wrap">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
              statusFilter === f.value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"
            )}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground self-center">
          {filtered.length} de {accountabilities.length}
        </span>
      </div>

      {/* List */}
      <ScrollArea className="h-64 rounded-md border">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 text-muted-foreground text-sm gap-1">
            <Search className="size-6 opacity-30" />
            <span>Nenhuma prestação encontrada</span>
          </div>
        ) : (
          <div className="divide-y">
            {filtered.map((acc) => {
              const isSelected = selected?.id === acc.id
              return (
                <button
                  key={acc.id}
                  onClick={() => onSelect(acc)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/50",
                    isSelected && "bg-primary/5 hover:bg-primary/10"
                  )}
                >
                  {/* Selected indicator */}
                  <div className={cn(
                    "size-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors",
                    isSelected ? "border-primary bg-primary" : "border-muted-foreground/30"
                  )}>
                    {isSelected && <CheckCircle2 className="size-3 text-primary-foreground" />}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground shrink-0">{acc.code}</span>
                      <span className="text-sm font-medium truncate">{acc.title}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">{acc.username}</span>
                      {acc.startDate ? (
                        <span className="text-xs text-muted-foreground">· {fmtDate(acc.startDate)}</span>
                      ) : null}
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge
                      variant="outline"
                      className={cn("text-[10px] px-1.5 py-0 h-4 border", STATUS_COLORS[acc.status] ?? "")}
                    >
                      {acc.status}
                    </Badge>
                    <span className="text-xs font-semibold tabular-nums">{fmt(acc.totalAmount ?? 0)}</span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </ScrollArea>

      {/* Selected summary */}
      {selected && (
        <div className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 flex items-center justify-between">
          <div className="text-sm">
            <span className="font-mono text-xs text-muted-foreground mr-2">{selected.code}</span>
            <span className="font-medium">{selected.title}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            onClick={() => onSelect(selected)}
          >
            <X className="size-3" />
          </Button>
        </div>
      )}
    </div>
  )
}
