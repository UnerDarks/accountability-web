"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  HelpArticlesService,
  CreateArticlePayload,
  UpdateArticlePayload,
} from "../services/help-articles.service"

export const articleKeys = {
  all:       ["help-articles"] as const,
  published: () => [...articleKeys.all, "published"] as const,
  admin:     () => [...articleKeys.all, "admin"] as const,
}

export function usePublishedArticlesQuery() {
  return useQuery({
    queryKey: articleKeys.published(),
    queryFn:  HelpArticlesService.listPublished,
    staleTime: 1000 * 60 * 5,
  })
}

export function useAdminArticlesQuery() {
  return useQuery({
    queryKey: articleKeys.admin(),
    queryFn:  HelpArticlesService.listAll,
    staleTime: 1000 * 30,
  })
}

export function useCreateArticleMutation(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateArticlePayload) => HelpArticlesService.create(payload),
    onSuccess: () => {
      toast.success("Artigo criado.")
      qc.invalidateQueries({ queryKey: articleKeys.all })
      onSuccess?.()
    },
    onError: () => toast.error("Erro ao criar artigo."),
  })
}

export function useUpdateArticleMutation(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateArticlePayload }) =>
      HelpArticlesService.update(id, payload),
    onSuccess: () => {
      toast.success("Artigo atualizado.")
      qc.invalidateQueries({ queryKey: articleKeys.all })
      onSuccess?.()
    },
    onError: () => toast.error("Erro ao atualizar artigo."),
  })
}

export function useDeleteArticleMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => HelpArticlesService.remove(id),
    onSuccess: () => {
      toast.success("Artigo removido.")
      qc.invalidateQueries({ queryKey: articleKeys.all })
    },
    onError: () => toast.error("Erro ao remover artigo."),
  })
}
