"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Mail, Phone, Plus, Pencil } from "lucide-react"
import {
  createUserSchema,
  editUserSchema,
  CreateUserFormData,
  EditUserFormData,
} from "../../schemas/user-form-schema"
import {
  useCreateUserMutation,
  useUpdateUserMutation,
} from "../../hooks/mutations/use-admin-users-mutations"
import { UserModel } from "../../model/UserModel"

// ─── shared Field wrapper ────────────────────────────────────────────────────

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[13px] font-medium text-foreground/75">{label}</Label>
      {children}
      {error && <p className="text-[12px] text-red-500">{error}</p>}
    </div>
  )
}

// ─── Create dialog ────────────────────────────────────────────────────────────

interface CreateDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
}

export function CreateUserDialog({ open, onOpenChange }: CreateDialogProps) {
  const mutation = useCreateUserMutation()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
  })

  function handleClose(v: boolean) {
    if (!v) reset()
    onOpenChange(v)
  }

  function onSubmit(data: CreateUserFormData) {
    mutation.mutate(
      { ...data, phone: data.phone || undefined },
      { onSuccess: () => handleClose(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="size-5 text-primary" />
            Criar novo usuário
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
          <Field label="Nome completo" error={errors.username?.message}>
            <Input
              placeholder="João Silva"
              autoFocus
              {...register("username")}
            />
          </Field>

          <Field label="E-mail" error={errors.email?.message}>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="email"
                placeholder="joao@empresa.com"
                className="pl-9"
                {...register("email")}
              />
            </div>
          </Field>

          <Field
            label="Telefone (opcional)"
            error={errors.phone?.message}
          >
            <div className="relative">
              <Phone className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="(11) 99999-9999"
                className="pl-9"
                {...register("phone")}
              />
            </div>
          </Field>

          <Field label="Senha inicial" error={errors.password?.message}>
            <Input
              type="password"
              placeholder="Mínimo 6 caracteres"
              {...register("password")}
            />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleClose(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending} className="gap-2">
              {mutation.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              Criar usuário
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Edit dialog ──────────────────────────────────────────────────────────────

interface EditDialogProps {
  user: UserModel
  open: boolean
  onOpenChange: (v: boolean) => void
}

export function EditUserDialog({ user, open, onOpenChange }: EditDialogProps) {
  const mutation = useUpdateUserMutation()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditUserFormData>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      username: user.username,
      email: user.email,
      phone: user.phone ?? "",
      password: "",
    },
  })

  // Re-sync form when user changes
  useEffect(() => {
    reset({
      username: user.username,
      email: user.email,
      phone: user.phone ?? "",
      password: "",
    })
  }, [user, reset])

  function handleClose(v: boolean) {
    if (!v) reset()
    onOpenChange(v)
  }

  function onSubmit(data: EditUserFormData) {
    mutation.mutate(
      {
        id: user.id,
        payload: {
          username: data.username,
          email: data.email,
          password: data.password || "@@no-change@@",
          phone: data.phone || undefined,
        },
      },
      { onSuccess: () => handleClose(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="size-5 text-primary" />
            Editar usuário
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
          <Field label="Nome completo" error={errors.username?.message}>
            <Input
              placeholder="João Silva"
              autoFocus
              {...register("username")}
            />
          </Field>

          <Field label="E-mail" error={errors.email?.message}>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="email"
                placeholder="joao@empresa.com"
                className="pl-9"
                {...register("email")}
              />
            </div>
          </Field>

          <Field
            label="Telefone (opcional)"
            error={errors.phone?.message}
          >
            <div className="relative">
              <Phone className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="(11) 99999-9999"
                className="pl-9"
                {...register("phone")}
              />
            </div>
          </Field>

          <Field
            label="Nova senha (opcional)"
            error={errors.password?.message}
          >
            <Input
              type="password"
              placeholder="Deixe em branco para não alterar"
              {...register("password")}
            />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleClose(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending} className="gap-2">
              {mutation.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              Salvar alterações
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
