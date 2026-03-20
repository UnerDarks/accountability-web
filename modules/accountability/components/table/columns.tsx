"use client"

import { ColumnDef } from "@tanstack/react-table"
import { useRouter } from "next/navigation"
import { AccountabilityModel } from "../../model/AccountabilityModel"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getPriorityColor, getPriorityLabel } from "@/utils/get-priority-color"
import { Calendar, Eye, Flag, MoreHorizontal, Pen, Trash } from "lucide-react"
import { formatDate } from "@/utils/format-date"
import { compactCurrency } from "@/utils/compact-currency"
import { Button } from "@/components/ui/button"
import { statusLabels } from "@/utils/status-labels"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// ─── Actions cell — precisa de useRouter, então fica num componente separado ──

function ActionsCell({ item }: { item: AccountabilityModel }) {


  return (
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

        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
            <Eye className="h-4 w-4" />
            Visualizar
          </DropdownMenuItem>

          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
            <Pen className="h-4 w-4" />
            Editar
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="text-red-600 focus:text-red-600"
            onClick={(e) => e.stopPropagation()}
          >
            <Trash className="h-4 w-4" />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// ─── Column definitions ───────────────────────────────────────────────────────

export const columns: ColumnDef<AccountabilityModel>[] = [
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
      const initials = username !== "—"
        ? username.split(" ").map((n: string) => n[0]).slice(0, 2).join("")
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
        <div className={`flex items-center gap-2 ${getPriorityColor(priority)}`}>
          <Flag className="h-4 w-4" />
          {getPriorityLabel(priority)}
        </div>
      )
    },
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
    accessorKey: "status",
    header: "Status",
    filterFn: "equalsString",
    cell: ({ row }) => {
      const status = row.getValue<string>("status")
      return <Badge>{statusLabels[status]}</Badge>
    },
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
