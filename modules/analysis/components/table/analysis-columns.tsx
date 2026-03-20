"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import { compactCurrency } from "@/utils/compact-currency"
import { formatDate } from "@/utils/format-date"
import { getPriorityColor, getPriorityLabel } from "@/utils/get-priority-color"
import { ColumnDef } from "@tanstack/react-table"
import {
  Calendar,
  Copy,
  Eye,
  Flag,
  History,
  MoreHorizontal,
  Play,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { StartReviewDialog } from "../dialog/start-review-dialog"

// ── Actions cell ──────────────────────────────────────────────────────────────

function ActionsCell({ item }: { item: AccountabilityModel }) {
  const router = useRouter()
  const [reviewOpen, setReviewOpen] = useState(false)

  function goToDetail() {
    router.push(`/app/analysis/${item.id}`)
  }

  return (
    <>
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Abrir ações para ${item.title}`}
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-44">
            {item.status === "SUBMITTED" && (
              <DropdownMenuItem onClick={() => setReviewOpen(true)}>
                <Play className="h-4 w-4" />
                Iniciar análise
              </DropdownMenuItem>
            )}

            {item.status === "UNDER_REVIEW" && (
              <DropdownMenuItem onClick={goToDetail}>
                <Eye className="h-4 w-4" />
                Ver detalhes
              </DropdownMenuItem>
            )}

            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
              <History className="h-4 w-4" />
              Ver histórico
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation()
                navigator.clipboard.writeText(item.code)
              }}
            >
              <Copy className="h-4 w-4" />
              Copiar código
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <StartReviewDialog
        item={item}
        open={reviewOpen}
        onOpenChange={setReviewOpen}
      />
    </>
  )
}

// ── Column defs ───────────────────────────────────────────────────────────────

export const analysisColumns: ColumnDef<AccountabilityModel>[] = [
  {
    accessorKey: "title",
    header: "Registro",
    enableGlobalFilter: true,
    cell: ({ row }) => {
      const item = row.original
      return (
        <div className="space-y-1">
          <p className="wrap-break-words font-medium">{item.title}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-mono">{item.code}</span>
            <span>•</span>
            <Badge variant="outline" className="text-xs">
              {item.type}
            </Badge>
          </div>
        </div>
      )
    },
  },

  {
    accessorKey: "username",
    header: "Responsável",
    enableGlobalFilter: true,
    cell: ({ row }) => {
      const username = row.getValue<string>("username") || "—"
      const initials =
        username !== "—"
          ? username
              .split(" ")
              .map((n: string) => n[0])
              .slice(0, 2)
              .join("")
          : "?"
      return (
        <div className="flex items-center gap-2">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <p className="text-sm">{username}</p>
        </div>
      )
    },
  },

  {
    accessorKey: "priority",
    header: "Prioridade",
    cell: ({ row }) => {
      const priority = row.getValue<string>("priority")
      return (
        <div className={cn("flex items-center gap-2", getPriorityColor(priority))}>
          <Flag className="h-4 w-4" />
          {getPriorityLabel(priority)}
        </div>
      )
    },
  },

  {
    accessorKey: "documentCount",
    header: "Docs",
    cell: ({ row }) => (
      <span className="font-medium text-muted-foreground">
        {row.getValue<number>("documentCount")}
      </span>
    ),
  },

  {
    accessorKey: "startDate",
    header: "Início",
    cell: ({ row }) => (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Calendar className="h-4 w-4" />
        {formatDate(row.getValue<number>("startDate"))}
      </div>
    ),
  },

  {
    accessorKey: "endDate",
    header: "Prazo",
    cell: ({ row }) => (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Calendar className="h-4 w-4" />
        {formatDate(row.getValue<number>("endDate"))}
      </div>
    ),
  },

  {
    accessorKey: "totalAmount",
    header: "Valor",
    cell: ({ row }) => (
      <div className="font-medium">
        {compactCurrency(row.getValue<number>("totalAmount"))}
      </div>
    ),
  },

  {
    id: "actions",
    header: "",
    size: 48,
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) => <ActionsCell item={row.original} />,
  },
]
