"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ChevronRight,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Shield,
  ShieldCheck,
  Trash2,
  X,
  Tag,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { RoleModel, PermissionModel } from "../../model/RoleModel"
import {
  useAdminRolesQuery,
  useAdminPermissionsCatalogQuery,
  useRolePermissionsQuery,
} from "../../hooks/queries/use-admin-roles-query"
import {
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useAssignPermissionToRoleMutation,
  useRemovePermissionFromRoleMutation,
  useCreatePermissionMutation,
  useDeletePermissionMutation,
} from "../../hooks/mutations/use-admin-roles-mutations"

// ─── schemas ──────────────────────────────────────────────────────────────────

const roleSchema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres").max(50),
  description: z.string().max(200).optional().or(z.literal("")),
})
type RoleFormData = z.infer<typeof roleSchema>

const permissionSchema = z.object({
  module:   z.string().min(1, "Obrigatório"),
  resource: z.string().min(1, "Obrigatório"),
  action:   z.enum(["CREATE", "READ", "UPDATE", "DELETE", "MANAGE"]),
})
type PermissionFormData = z.infer<typeof permissionSchema>

// ─── ACTION_COLORS ────────────────────────────────────────────────────────────

const ACTION_COLORS: Record<string, string> = {
  CREATE: "border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400",
  READ:   "border-blue-400 bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400",
  UPDATE: "border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400",
  DELETE: "border-red-400 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
  MANAGE: "border-violet-400 bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400",
}

function PermBadge({ action }: { action: string }) {
  return (
    <Badge variant="outline" className={cn("text-[10px] font-semibold uppercase tracking-wide", ACTION_COLORS[action] ?? "")}>
      {action}
    </Badge>
  )
}

// ─── RoleFormDialog ───────────────────────────────────────────────────────────

function RoleFormDialog({
  open, onOpenChange, role,
}: {
  open: boolean; onOpenChange: (v: boolean) => void; role?: RoleModel
}) {
  const createMutation = useCreateRoleMutation()
  const updateMutation = useUpdateRoleMutation()
  const isPending = createMutation.isPending || updateMutation.isPending

  const { register, handleSubmit, reset, formState: { errors } } = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: { name: role?.name ?? "", description: role?.description ?? "" },
  })

  function handleClose(v: boolean) { if (!v) reset(); onOpenChange(v) }

  function onSubmit(data: RoleFormData) {
    const payload = { name: data.name, description: data.description || undefined }
    if (role) {
      updateMutation.mutate({ id: role.id, payload }, { onSuccess: () => handleClose(false) })
    } else {
      createMutation.mutate(payload, { onSuccess: () => handleClose(false) })
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {role ? <><Pencil className="size-4 text-primary" /> Editar role</> : <><Plus className="size-4 text-primary" /> Nova role</>}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label className="text-[13px] text-foreground/75">Nome</Label>
            <Input placeholder="ex: MANAGER" {...register("name")} autoFocus />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-[13px] text-foreground/75">Descrição <span className="text-muted-foreground">(opcional)</span></Label>
            <Input placeholder="Descreva as responsabilidades..." {...register("description")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => handleClose(false)}>Cancelar</Button>
            <Button type="submit" disabled={isPending} className="gap-2">
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {role ? "Salvar" : "Criar role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── PermissionFormDialog ─────────────────────────────────────────────────────

function PermissionFormDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const mutation = useCreatePermissionMutation()
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<PermissionFormData>({
    resolver: zodResolver(permissionSchema),
    defaultValues: { action: "READ" },
  })

  function handleClose(v: boolean) { if (!v) reset(); onOpenChange(v) }

  function onSubmit(data: PermissionFormData) {
    mutation.mutate(data, { onSuccess: () => handleClose(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="size-4 text-primary" /> Nova permissão
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[13px] text-foreground/75">Módulo</Label>
              <Input placeholder="ex: EXPENSE" {...register("module")} autoFocus />
              {errors.module && <p className="text-xs text-red-500">{errors.module.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-[13px] text-foreground/75">Recurso</Label>
              <Input placeholder="ex: APPROVAL" {...register("resource")} />
              {errors.resource && <p className="text-xs text-red-500">{errors.resource.message}</p>}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[13px] text-foreground/75">Ação</Label>
            <Select
              value={watch("action")}
              onValueChange={(v) => setValue("action", v as PermissionFormData["action"])}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["CREATE", "READ", "UPDATE", "DELETE", "MANAGE"].map((a) => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => handleClose(false)}>Cancelar</Button>
            <Button type="submit" disabled={mutation.isPending} className="gap-2">
              {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
              Criar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── RoleDetail — right panel ─────────────────────────────────────────────────

function RoleDetail({ role, onClose }: { role: RoleModel; onClose: () => void }) {
  const { data: assignedPerms = [], isLoading } = useRolePermissionsQuery(role.id)
  const { data: catalog = [] } = useAdminPermissionsCatalogQuery()

  const assignMutation  = useAssignPermissionToRoleMutation(role.id)
  const removeMutation  = useRemovePermissionFromRoleMutation(role.id)

  const assignedIds = new Set(assignedPerms.map((p) => p.id))
  const available   = catalog.filter((p) => !assignedIds.has(p.id))

  const [filter, setFilter] = useState("")
  const filteredAvailable = available.filter((p) =>
    `${p.module} ${p.resource} ${p.action}`.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-primary" />
            {role.name}
          </p>
          {role.description && (
            <p className="text-xs text-muted-foreground mt-0.5">{role.description}</p>
          )}
        </div>
        <Button variant="ghost" size="icon" className="size-7" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>

      <Separator />

      {/* Assigned permissions */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Permissões atribuídas · {assignedPerms.length}
        </p>
        {isLoading ? (
          <div className="space-y-1.5">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-7 w-full rounded-lg" />)}</div>
        ) : assignedPerms.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2 text-center">Nenhuma permissão atribuída.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {assignedPerms.map((p) => (
              <div key={p.id} className="group flex items-center gap-1 rounded-lg border bg-muted/40 px-2 py-1 text-xs">
                <span className="text-muted-foreground">{p.module}:{p.resource}</span>
                <PermBadge action={p.action} />
                <button
                  onClick={() => removeMutation.mutate(p.id)}
                  disabled={removeMutation.isPending}
                  className="ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Available to assign */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Adicionar permissão
        </p>
        <Input
          placeholder="Filtrar permissões..."
          className="h-7 text-xs"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="max-h-40 overflow-y-auto space-y-1">
          {filteredAvailable.length === 0 ? (
            <p className="text-xs text-muted-foreground py-2 text-center">
              {filter ? "Nenhuma permissão encontrada." : "Todas as permissões já foram atribuídas."}
            </p>
          ) : (
            filteredAvailable.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-lg border bg-muted/20 px-2.5 py-1.5 text-xs hover:bg-muted/40 transition-colors"
              >
                <span className="text-muted-foreground">
                  {p.module}:{p.resource}
                </span>
                <div className="flex items-center gap-2">
                  <PermBadge action={p.action} />
                  <button
                    onClick={() => assignMutation.mutate(p.id)}
                    disabled={assignMutation.isPending}
                    className="text-primary hover:text-primary/80 transition-colors"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ─── RolesTab ─────────────────────────────────────────────────────────────────

export function RolesTab() {
  const { data: roles = [], isLoading: rolesLoading } = useAdminRolesQuery()
  const { data: perms = [], isLoading: permsLoading } = useAdminPermissionsCatalogQuery()
  const deleteRoleMutation = useDeleteRoleMutation()
  const deletePermMutation = useDeletePermissionMutation()

  const [selectedRole,   setSelectedRole]   = useState<RoleModel | null>(null)
  const [roleFormOpen,   setRoleFormOpen]   = useState(false)
  const [editRole,       setEditRole]       = useState<RoleModel | undefined>()
  const [permFormOpen,   setPermFormOpen]   = useState(false)
  const [deleteRoleId,   setDeleteRoleId]   = useState<string | null>(null)
  const [deletePermId,   setDeletePermId]   = useState<string | null>(null)

  function openCreate() { setEditRole(undefined); setRoleFormOpen(true) }
  function openEdit(r: RoleModel) { setEditRole(r); setRoleFormOpen(true) }

  // Group permissions by module
  const permsByModule = perms.reduce<Record<string, PermissionModel[]>>((acc, p) => {
    const key = p.module
    if (!acc[key]) acc[key] = []
    acc[key].push(p)
    return acc
  }, {})

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* LEFT — Roles */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Shield className="size-4 text-primary" /> Roles
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Grupos de permissões atribuídos aos usuários
            </p>
          </div>
          <Button size="sm" onClick={openCreate} className="gap-1.5">
            <Plus className="size-4" /> Nova role
          </Button>
        </div>

        {rolesLoading ? (
          <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
        ) : roles.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 gap-2 text-center">
            <Shield className="size-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">Nenhuma role cadastrada.</p>
            <Button size="sm" variant="outline" onClick={openCreate} className="gap-1.5">
              <Plus className="size-4" /> Criar primeira role
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {roles.map((role) => {
              const isSelected = selectedRole?.id === role.id
              return (
                <div
                  key={role.id}
                  onClick={() => setSelectedRole(isSelected ? null : role)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 transition-colors",
                    isSelected
                      ? "border-primary/30 bg-primary/5"
                      : "bg-card hover:bg-muted/30",
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      isSelected ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground",
                    )}>
                      {role.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{role.name}</p>
                      {role.description && (
                        <p className="text-xs text-muted-foreground truncate">{role.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(role)}>
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 text-destructive hover:text-destructive"
                      onClick={() => setDeleteRoleId(role.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                    <ChevronRight className={cn("size-4 text-muted-foreground transition-transform", isSelected && "rotate-90")} />
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Role detail panel */}
        {selectedRole && (
          <RoleDetail role={selectedRole} onClose={() => setSelectedRole(null)} />
        )}
      </div>

      {/* RIGHT — Permissions catalog */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Lock className="size-4 text-primary" /> Permissões
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Catálogo de permissões disponíveis para atribuição
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setPermFormOpen(true)} className="gap-1.5">
            <Plus className="size-4" /> Nova permissão
          </Button>
        </div>

        {permsLoading ? (
          <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 rounded-xl" />)}</div>
        ) : perms.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 gap-2 text-center">
            <Lock className="size-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">Nenhuma permissão cadastrada.</p>
            <Button size="sm" variant="outline" onClick={() => setPermFormOpen(true)} className="gap-1.5">
              <Plus className="size-4" /> Criar permissão
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(permsByModule).map(([module, items]) => (
              <div key={module} className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                  <Tag className="size-3" />{module}
                </p>
                {items.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-lg border bg-card px-3 py-2 text-xs"
                  >
                    <span className="text-muted-foreground">{p.resource}</span>
                    <div className="flex items-center gap-2">
                      <PermBadge action={p.action} />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-6 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeletePermId(p.id)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dialogs */}
      <RoleFormDialog
        open={roleFormOpen}
        onOpenChange={setRoleFormOpen}
        role={editRole}
      />
      <PermissionFormDialog open={permFormOpen} onOpenChange={setPermFormOpen} />

      <AlertDialog open={!!deleteRoleId} onOpenChange={(v) => { if (!v) setDeleteRoleId(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover role</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá a role permanentemente e desvinculará todos os usuários associados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => {
                if (deleteRoleId) {
                  deleteRoleMutation.mutate(deleteRoleId, { onSuccess: () => { setDeleteRoleId(null); if (selectedRole?.id === deleteRoleId) setSelectedRole(null) } })
                }
              }}
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deletePermId} onOpenChange={(v) => { if (!v) setDeletePermId(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover permissão</AlertDialogTitle>
            <AlertDialogDescription>
              A permissão será removida do catálogo e de todas as roles que a possuem.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => {
                if (deletePermId) deletePermMutation.mutate(deletePermId, { onSuccess: () => setDeletePermId(null) })
              }}
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
