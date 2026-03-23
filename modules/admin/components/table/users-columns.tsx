"use client"

import { ColumnDef } from "@tanstack/react-table"
import { UserModel, UserRole } from "../../model/UserModel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Crown, Loader2, MoreHorizontal, Pencil, Trash2, User } from "lucide-react"
import { cn } from "@/lib/utils"

// ─── helpers ─────────────────────────────────────────────────────────────────

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 text-[11px] font-medium",
        role === "ADMIN"
          ? "border-violet-400 bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400"
          : "border-slate-300 bg-slate-50 text-slate-600 dark:bg-slate-900/30 dark:text-slate-400",
      )}
    >
      {role === "ADMIN" ? <Crown className="size-3" /> : <User className="size-3" />}
      {role === "ADMIN" ? "Admin" : "Usuário"}
    </Badge>
  )
}

export function UserAvatar({ name, email }: { name: string; email: string }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase()

  const palette = [
    "bg-violet-500",
    "bg-blue-500",
    "bg-emerald-500",
    "bg-amber-500",
    "bg-rose-500",
    "bg-cyan-500",
  ]
  const color = palette[email.charCodeAt(0) % palette.length]

  return (
    <div
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-white",
        color,
      )}
    >
      {initials}
    </div>
  )
}

// ─── Actions cell ────────────────────────────────────────────────────────────

interface ActionsCellProps {
  user: UserModel
  onEdit: (u: UserModel) => void
  onChangeRole: (u: UserModel) => void
  onDelete: (u: UserModel) => void
}

function ActionsCell({ user, onEdit, onChangeRole, onDelete }: ActionsCellProps) {
  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem
            onClick={(e) => { e.stopPropagation(); onEdit(user) }}
            className="gap-2"
          >
            <Pencil className="size-4" />
            Editar
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={(e) => { e.stopPropagation(); onChangeRole(user) }}
            className="gap-2"
          >
            {user.role === "ADMIN" ? (
              <><User className="size-4" /> Rebaixar para Usuário</>
            ) : (
              <><Crown className="size-4" /> Promover a Admin</>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={(e) => { e.stopPropagation(); onDelete(user) }}
            className="gap-2 text-destructive focus:text-destructive"
          >
            <Trash2 className="size-4" />
            Remover
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// ─── Column factory ───────────────────────────────────────────────────────────

export function buildUsersColumns(
  onEdit: (u: UserModel) => void,
  onChangeRole: (u: UserModel) => void,
  onDelete: (u: UserModel) => void,
): ColumnDef<UserModel>[] {
  return [
    {
      id: "user",
      header: "Usuário",
      cell: ({ row }) => {
        const u = row.original
        return (
          <div className="flex items-center gap-3">
            <UserAvatar name={u.username} email={u.email} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{u.username}</p>
              <p className="truncate text-xs text-muted-foreground">{u.email}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "phone",
      header: "Telefone",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.phone ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "role",
      header: "Papel",
      cell: ({ row }) => <RoleBadge role={row.original.role} />,
      filterFn: (row, _id, value) => row.original.role === value,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <ActionsCell
          user={row.original}
          onEdit={onEdit}
          onChangeRole={onChangeRole}
          onDelete={onDelete}
        />
      ),
    },
  ]
}
