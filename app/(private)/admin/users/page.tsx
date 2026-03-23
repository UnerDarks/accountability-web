"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, ShieldCheck, User, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { UserModel } from "@/modules/admin/model/UserModel"
import { useAdminUsersQuery } from "@/modules/admin/hooks/queries/use-admin-users-query"
import { UsersTable } from "@/modules/admin/components/table/users-table"
import { CreateUserDialog } from "@/modules/admin/components/dialog/user-form-dialog"
import { EditUserDialog } from "@/modules/admin/components/dialog/user-form-dialog"
import { ChangeRoleDialog } from "@/modules/admin/components/dialog/change-role-dialog"
import { DeleteUserDialog } from "@/modules/admin/components/dialog/delete-user-dialog"

// ─── Role filter tabs ─────────────────────────────────────────────────────────

const ROLE_TABS = [
  { value: "all",   label: "Todos",            icon: Users },
  { value: "ADMIN", label: "Administradores",  icon: ShieldCheck },
  { value: "USER",  label: "Usuários",         icon: User },
] as const

type RoleFilter = (typeof ROLE_TABS)[number]["value"]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const { data: users = [], isLoading, isError } = useAdminUsersQuery()

  const [search,       setSearch]       = useState("")
  const [roleFilter,   setRoleFilter]   = useState<RoleFilter>("all")
  const [createOpen,   setCreateOpen]   = useState(false)
  const [editTarget,   setEditTarget]   = useState<UserModel | null>(null)
  const [roleTarget,   setRoleTarget]   = useState<UserModel | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<UserModel | null>(null)

  const handleEdit       = useCallback((u: UserModel) => setEditTarget(u),   [])
  const handleChangeRole = useCallback((u: UserModel) => setRoleTarget(u),   [])
  const handleDelete     = useCallback((u: UserModel) => setDeleteTarget(u), [])

  const adminCount  = users.filter((u) => u.role === "ADMIN").length
  const memberCount = users.filter((u) => u.role === "USER").length

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Users className="size-6 text-primary" />
            Gestão de Usuários
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {isLoading
              ? "Carregando…"
              : `${users.length} usuário${users.length !== 1 ? "s" : ""} — ${adminCount} admin${adminCount !== 1 ? "s" : ""}, ${memberCount} membro${memberCount !== 1 ? "s" : ""}`}
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="size-4" />
          Novo usuário
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, e-mail ou telefone…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Role tabs */}
        <div className="flex gap-0.5 rounded-lg border bg-muted/40 p-0.5">
          {ROLE_TABS.map((tab) => {
            const Icon = tab.icon
            const count =
              tab.value === "all"
                ? users.length
                : users.filter((u) => u.role === tab.value).length
            return (
              <button
                key={tab.value}
                onClick={() => setRoleFilter(tab.value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  roleFilter === tab.value
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    roleFilter === tab.value
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      <UsersTable
        data={users}
        isLoading={isLoading}
        isError={isError}
        globalFilter={search}
        roleFilter={roleFilter}
        onEdit={handleEdit}
        onChangeRole={handleChangeRole}
        onDelete={handleDelete}
      />

      {/* Dialogs */}
      <CreateUserDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {editTarget && (
        <EditUserDialog
          user={editTarget}
          open
          onOpenChange={(v) => { if (!v) setEditTarget(null) }}
        />
      )}

      {roleTarget && (
        <ChangeRoleDialog
          user={roleTarget}
          open
          onOpenChange={(v) => { if (!v) setRoleTarget(null) }}
        />
      )}

      {deleteTarget && (
        <DeleteUserDialog
          user={deleteTarget}
          open
          onOpenChange={(v) => { if (!v) setDeleteTarget(null) }}
        />
      )}
    </div>
  )
}
