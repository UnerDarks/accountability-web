"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { CategoryService, CategoryPayload } from "../services/category.service"
import { toast } from "sonner"

export const categoryKeys = {
  all: ["categories"] as const,
  list: () => [...categoryKeys.all, "list"] as const,
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: CategoryService.list,
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateCategoryMutation(onSuccess?: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CategoryPayload) => CategoryService.create(payload),
    onSuccess: (cat) => {
      toast.success(`Categoria "${cat.name}" criada.`)
      queryClient.invalidateQueries({ queryKey: categoryKeys.list() })
      onSuccess?.()
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message ?? "Erro ao criar categoria."
      toast.error(msg)
    },
  })
}

export function useUpdateCategoryMutation(onSuccess?: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CategoryPayload }) =>
      CategoryService.update(id, payload),
    onSuccess: (cat) => {
      toast.success(`Categoria "${cat.name}" atualizada.`)
      queryClient.invalidateQueries({ queryKey: categoryKeys.list() })
      onSuccess?.()
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message ?? "Erro ao atualizar categoria."
      toast.error(msg)
    },
  })
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => CategoryService.delete(id),
    onSuccess: () => {
      toast.success("Categoria desativada.")
      queryClient.invalidateQueries({ queryKey: categoryKeys.list() })
    },
    onError: () => {
      toast.error("Erro ao desativar categoria.")
    },
  })
}
