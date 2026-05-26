"use client"

import { useState } from "react"
import {
  Shield,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
  ChevronRight,
  KeyRound,
  Lock,
  Search,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { RoleModel, PermissionModel } from "@/modules/admin/model/RoleModel"
import {
  useAdminRolesQuery,
  useAdminPermissionsCatalogQuery,
  useRolePermissionsQuery,
} from "@/modules/admin/hooks/queries/use-admin-roles-query"
import {
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useAssignPermissionToRoleMutation,
  useRemovePermissionFromRoleMutation,
} from "@/modules/admin/hooks/mutations/use-admin-roles-mutations"

// ─── Types ─────────────────────────────────────────────────────────────────────

type Panel = "permissions" | "catalog"

// ─── Module color map ───────────────────────────────────────────────────────────

const MODULE_COLORS: Record<string, string> = {
  AUTH:           "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800",
  IDENTITY:       "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/30 dark:text-violet-400 dark:border-violet-800",
  DASHBOARD:      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/30 dark:text-sky-400 dark:border-sky-800",
  AUDIT:          "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900/30 dark:text-slate-400 dark:border-slate-700",
  EXPENSE:        "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800",
  ACCOUNTABILITY: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800",
  REVIEW:         "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800",
  SUPPORT:        "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/30 dark:text-pink-400 dark:border-pink-800",
  WORKFLOW:       "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-400 dark:border-teal-800",
}

function moduleColor(m: string) {
  return MODULE_COLORS[m] ?? "bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-900/30 dark:text-gray-400"
}

// ─── Role form (inline) ─────────────────────────────────────────────────────────

function RoleForm({
  initial,
  onSave,
  onCancel,
  loading,
}: {
  initial?: { name: string; description: string }
  onSave: (name: string, description: string) => void
  onCancel: () => void
  loading: boolean
}) {
  const [name, setName]         = useState(initial?.name ?? "")
  const [desc, setDesc]         = useState(initial?.description ?? "")

  return (
    <div className="space-y-2 rounded-xl border bg-muted/40 p-3">
      <Input
        placeholder="Nome da role (ex: MANAGER)"
        value={name}
        onChange={(e) => setName(e.target.value.toUpperCase().replace(/\s/g, "_"))}
        className="h-8 text-sm font-mono"
        maxLength={50}
      />
      <Input
        placeholder="Descrição (opcional)"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        className="h-8 text-sm"
        maxLength={120}
      />
      <div className="flex gap-2 pt-1">
        <Button
          size="sm"
          className="h-7 gap-1.5 text-xs"
          onClick={() => onSave(name.trim(), desc.trim())}
          disabled={!name.trim() || loading}
        >
          {loading ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />}
          Salvar
        </Button>
        <Button size="sm" variant="ghost" className="h-7 gap-1.5 text-xs" onClick={onCancel}>
          <X className="size-3" /> Cancelar
        </Button>
      </div>
    </div>
  )
}

// ─── Role card ──────────────────────────────────────────────────────────────────

function RoleCard({
  role,
  selected,
  onSelect,
  onEdit,
  onDelete,
}: {
  role: RoleModel
  selected: boolean
  onSelect: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const isSystem = role.name === "ADMIN" || role.name === "USER"

  return (
    <div
      onClick={onSelect}
      className={cn(
        "group flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-all",
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/30 hover:bg-accent/30",
      )}
    >
      <div className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
        selected ? "bg-primary/10" : "bg-muted",
      )}>
        <Shield className={cn("size-4", selected ? "text-primary" : "text-muted-foreground")} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className={cn("text-sm font-semibold font-mono", selected && "text-primary")}>
            {role.name}
          </p>
          {isSystem && (
            <Badge variant="outline" className="h-4 px-1 text-[9px] text-muted-foreground">
              sistema
            </Badge>
          )}
        </div>
        {role.description && (
          <p className="truncate text-[11px] text-muted-foreground">{role.description}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <Button
          variant="ghost"
          size="icon"
          className="size-6"
          onClick={(e) => { e.stopPropagation(); onEdit() }}
          disabled={isSystem}
        >
          <Pencil className="size-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-6 text-destructive hover:text-destructive"
          onClick={(e) => { e.stopPropagation(); onDelete() }}
          disabled={isSystem}
        >
          <Trash2 className="size-3" />
        </Button>
      </div>

      {selected && <ChevronRight className="size-4 shrink-0 text-primary" />}
    </div>
  )
}

// ─── Permission toggle row ──────────────────────────────────────────────────────

function PermissionRow({
  permission,
  assigned,
  roleId,
}: {
  permission: PermissionModel
  assigned: boolean
  roleId: string
}) {
  const assign = useAssignPermissionToRoleMutation(roleId)
  const remove = useRemovePermissionFromRoleMutation(roleId)
  const loading = assign.isPending || remove.isPending

  function toggle() {
    if (assigned) remove.mutate(permission.id)
    else          assign.mutate(permission.id)
  }

  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-accent/40 transition-colors">
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
          assigned
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-background hover:border-primary/50",
        )}
      >
        {loading ? (
          <Loader2 className="size-3 animate-spin" />
        ) : assigned ? (
          <Check className="size-3" />
        ) : null}
      </button>

      <div className="min-w-0 flex-1">
        <span className="font-mono text-xs text-foreground">
          {permission.resource}
          <span className="mx-1 text-muted-foreground">·</span>
          <span className="text-muted-foreground">{permission.action}</span>
        </span>
      </div>
    </div>
  )
}

// ─── Page ───────────────────────────────────────────────────────────────────────

export default function RolesPage() {
  const { data: roles = [],       isLoading: rolesLoading }   = useAdminRolesQuery()
  const { data: catalog = [],     isLoading: catalogLoading } = useAdminPermissionsCatalogQuery()

  const [selectedRole,  setSelectedRole]  = useState<RoleModel | null>(null)
  const [panel,         setPanel]         = useState<Panel>("permissions")
  const [creating,      setCreating]      = useState(false)
  const [editingRole,   setEditingRole]   = useState<RoleModel | null>(null)
  const [permSearch,    setPermSearch]    = useState("")

  const { data: rolePerms = [], isLoading: rolePermsLoading } =
    useRolePermissionsQuery(selectedRole?.id ?? null)

  const createRole = useCreateRoleMutation()
  const updateRole = useUpdateRoleMutation()
  const deleteRole = useDeleteRoleMutation()

  // Group catalog by module
  const catalogGrouped = catalog
    .filter((p) =>
      permSearch.trim() === "" ||
      `${p.module} ${p.resource} ${p.action}`.toLowerCase().includes(permSearch.toLowerCase())
    )
    .reduce<Record<string, PermissionModel[]>>((acc, p) => {
      if (!acc[p.module]) acc[p.module] = []
      acc[p.module].push(p)
      return acc
    }, {})

  const assignedIds = new Set(rolePerms.map((p) => p.id))

  return (
    <div className="flex h-[calc(100vh-7rem)] gap-4">

      {/* ── Left: Roles list ── */}
      <div className="flex w-72 shrink-0 flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-base font-semibold">
              <Shield className="size-4 text-primary" />
              Roles
            </h1>
            <p className="text-xs text-muted-foreground">
              {roles.length} role{roles.length !== 1 ? "s" : ""} cadastrada{roles.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button
            size="sm"
            className="h-7 gap-1.5 text-xs"
            onClick={() => { setCreating(true); setEditingRole(null) }}
          >
            <Plus className="size-3" />
            Nova
          </Button>
        </div>

        {/* Create form */}
        {creating && (
          <RoleForm
            loading={createRole.isPending}
            onCancel={() => setCreating(false)}
            onSave={(name, description) =>
              createRole.mutate(
                { name, description },
                { onSuccess: () => setCreating(false) },
              )
            }
          />
        )}

        {/* Role list */}
        <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto">
          {rolesLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))
            : roles.map((role) =>
                editingRole?.id === role.id ? (
                  <RoleForm
                    key={role.id}
                    initial={{ name: role.name, description: role.description ?? "" }}
                    loading={updateRole.isPending}
                    onCancel={() => setEditingRole(null)}
                    onSave={(name, description) =>
                      updateRole.mutate(
                        { id: role.id, payload: { name, description } },
                        { onSuccess: () => setEditingRole(null) },
                      )
                    }
                  />
                ) : (
                  <RoleCard
                    key={role.id}
                    role={role}
                    selected={selectedRole?.id === role.id}
                    onSelect={() => { setSelectedRole(role); setPanel("permissions") }}
                    onEdit={() => setEditingRole(role)}
                    onDelete={() =>
                      deleteRole.mutate(role.id, {
                        onSuccess: () => { if (selectedRole?.id === role.id) setSelectedRole(null) },
                      })
                    }
                  />
                ),
              )
          }
        </div>
      </div>

      {/* ── Right: Permission panel ── */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
        {!selectedRole ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
            <Lock className="size-10 opacity-20" />
            <p className="text-sm">Selecione uma role para gerenciar permissões</p>
          </div>
        ) : (
          <>
            {/* Panel header */}
            <div className="flex items-center justify-between border-b px-5 py-3.5">
              <div>
                <p className="font-semibold">
                  <span className="font-mono text-primary">{selectedRole.name}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {rolePerms.length} permissão{rolePerms.length !== 1 ? "ões" : ""} atribuída{rolePerms.length !== 1 ? "s" : ""}
                  &ensp;·&ensp;
                  {catalog.length} no catálogo
                </p>
              </div>

              {/* Panel tabs */}
              <div className="flex gap-0.5 rounded-lg border bg-muted/40 p-0.5">
                {(["permissions", "catalog"] as Panel[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPanel(p)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors",
                      panel === p
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {p === "permissions" ? (
                      <><KeyRound className="size-3" /> Atribuídas</>
                    ) : (
                      <><Shield className="size-3" /> Catálogo</>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="border-b px-5 py-2.5">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Filtrar permissões..."
                  className="h-7 pl-8 text-xs"
                  value={permSearch}
                  onChange={(e) => setPermSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-4 py-3">
              {panel === "permissions" ? (
                /* ── Assigned permissions ── */
                rolePermsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Skeleton key={i} className="h-8 w-full rounded-lg" />
                    ))}
                  </div>
                ) : rolePerms.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
                    <Lock className="size-8 opacity-20" />
                    <p className="text-sm">Nenhuma permissão atribuída</p>
                    <p className="text-xs">Use o Catálogo para adicionar permissões</p>
                  </div>
                ) : (
                  /* Group assigned permissions by module */
                  Object.entries(
                    rolePerms
                      .filter((p) =>
                        permSearch === "" ||
                        `${p.module} ${p.resource} ${p.action}`.toLowerCase().includes(permSearch.toLowerCase())
                      )
                      .reduce<Record<string, PermissionModel[]>>((acc, p) => {
                        if (!acc[p.module]) acc[p.module] = []
                        acc[p.module].push(p)
                        return acc
                      }, {})
                  ).map(([mod, perms]) => (
                    <div key={mod} className="mb-4">
                      <div className="mb-1.5 flex items-center gap-2">
                        <Badge variant="outline" className={cn("h-5 px-1.5 text-[10px] font-semibold", moduleColor(mod))}>
                          {mod}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">{perms.length}</span>
                      </div>
                      <div className="space-y-0.5">
                        {perms.map((p) => (
                          <PermissionRow
                            key={p.id}
                            permission={p}
                            assigned={true}
                            roleId={selectedRole.id}
                          />
                        ))}
                      </div>
                    </div>
                  ))
                )
              ) : (
                /* ── Full catalog with toggle ── */
                catalogLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <Skeleton key={i} className="h-8 w-full rounded-lg" />
                    ))}
                  </div>
                ) : (
                  Object.entries(catalogGrouped).map(([mod, perms]) => (
                    <div key={mod} className="mb-4">
                      <div className="mb-1.5 flex items-center gap-2">
                        <Badge variant="outline" className={cn("h-5 px-1.5 text-[10px] font-semibold", moduleColor(mod))}>
                          {mod}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {perms.filter((p) => assignedIds.has(p.id)).length}/{perms.length}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        {perms.map((p) => (
                          <PermissionRow
                            key={p.id}
                            permission={p}
                            assigned={assignedIds.has(p.id)}
                            roleId={selectedRole.id}
                          />
                        ))}
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
