"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ProjectService, CreateProjectPayload, UpdateProjectPayload } from "../services/project.service"

export const projectKeys = {
  all:    ["projects"] as const,
  list:   () => [...projectKeys.all, "list"] as const,
  active: () => [...projectKeys.all, "active"] as const,
  detail: (id: string) => [...projectKeys.all, "detail", id] as const,
}

export function useProjectsQuery() {
  return useQuery({
    queryKey: projectKeys.list(),
    queryFn:  ProjectService.listAll,
    staleTime: 1000 * 60,
  })
}

export function useActiveProjectsQuery() {
  return useQuery({
    queryKey: projectKeys.active(),
    queryFn:  ProjectService.listActive,
    staleTime: 1000 * 60,
  })
}

export function useCreateProjectMutation(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => ProjectService.create(payload),
    onSuccess: (p) => {
      toast.success(`Projeto ${p.code} criado.`)
      qc.invalidateQueries({ queryKey: projectKeys.all })
      onSuccess?.()
    },
    onError: () => toast.error("Erro ao criar projeto."),
  })
}

export function useUpdateProjectMutation(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProjectPayload }) =>
      ProjectService.update(id, payload),
    onSuccess: () => {
      toast.success("Projeto atualizado.")
      qc.invalidateQueries({ queryKey: projectKeys.all })
      onSuccess?.()
    },
    onError: () => toast.error("Erro ao atualizar projeto."),
  })
}

export function useDeleteProjectMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => ProjectService.remove(id),
    onSuccess: () => {
      toast.success("Projeto removido.")
      qc.invalidateQueries({ queryKey: projectKeys.all })
    },
    onError: () => toast.error("Erro ao remover projeto."),
  })
}
