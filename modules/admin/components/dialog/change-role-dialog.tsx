"use client"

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
import { Loader2 } from "lucide-react"
import { useChangeRoleMutation } from "../../hooks/mutations/use-admin-users-mutations"
import { UserModel, UserRole } from "../../model/UserModel"

interface Props {
  user: UserModel
  open: boolean
  onOpenChange: (v: boolean) => void
}

export function ChangeRoleDialog({ user, open, onOpenChange }: Props) {
  const mutation = useChangeRoleMutation()
  const isAdmin    = user.roles?.includes("ADMIN") ?? false
  const targetRole: UserRole = isAdmin ? "USER" : "ADMIN"

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Alterar papel do usuário</AlertDialogTitle>
          <AlertDialogDescription>
            Você está prestes a alterar o papel de <strong>{user.username}</strong> de{" "}
            <strong>{isAdmin ? "Administrador" : "Usuário"}</strong> para{" "}
            <strong>{targetRole === "ADMIN" ? "Administrador" : "Usuário"}</strong>.
            {targetRole === "ADMIN" && (
              <> O usuário terá acesso ao painel administrativo e deverá configurar o 2FA.</>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              mutation.mutate(
                { id: user.id, role: targetRole },
                { onSuccess: () => onOpenChange(false) },
              )
            }
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Alterando…
              </>
            ) : (
              "Confirmar"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
