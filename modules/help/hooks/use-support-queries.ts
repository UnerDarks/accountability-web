"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { SupportService, CreateTicketPayload } from "../services/support.service"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export const supportKeys = {
  all: ["support"] as const,
  tickets: () => [...supportKeys.all, "tickets"] as const,
  stats: () => [...supportKeys.all, "stats"] as const,
  ticket: (id: string) => [...supportKeys.all, "ticket", id] as const,
  messages: (id: string) => [...supportKeys.all, "messages", id] as const,
}

export function useMyTicketsQuery() {
  return useQuery({
    queryKey: supportKeys.tickets(),
    queryFn: SupportService.listMyTickets,
    staleTime: 1000 * 60,
  })
}

export function useTicketStatsQuery() {
  return useQuery({
    queryKey: supportKeys.stats(),
    queryFn: SupportService.getMyStats,
    staleTime: 1000 * 60 * 2,
  })
}

export function useCreateTicketMutation(onSuccess?: () => void) {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: (payload: CreateTicketPayload) => SupportService.createTicket(payload),
    onSuccess: (ticket) => {
      toast.success(`Chamado ${ticket.protocol} aberto!`)
      queryClient.invalidateQueries({ queryKey: supportKeys.tickets() })
      queryClient.invalidateQueries({ queryKey: supportKeys.stats() })
      onSuccess?.()
      router.push(`/app/help/${ticket.id}`)
    },
    onError: () => {
      toast.error("Erro ao abrir chamado. Tente novamente.")
    },
  })
}

export function useTicketQuery(id: string) {
  return useQuery({
    queryKey: supportKeys.ticket(id),
    queryFn: () => SupportService.getById(id),
    staleTime: 1000 * 30,
  })
}

export function useMessagesQuery(ticketId: string) {
  return useQuery({
    queryKey: supportKeys.messages(ticketId),
    queryFn: () => SupportService.listMessages(ticketId),
    refetchInterval: 5000,
    staleTime: 0,
  })
}

export function useSendMessageMutation(ticketId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (content: string) => SupportService.sendMessage(ticketId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supportKeys.messages(ticketId) })
    },
    onError: () => {
      toast.error("Erro ao enviar mensagem.")
    },
  })
}

export function useCloseTicketMutation(ticketId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => SupportService.closeTicket(ticketId),
    onSuccess: () => {
      toast.success("Chamado encerrado.")
      queryClient.invalidateQueries({ queryKey: supportKeys.ticket(ticketId) })
      queryClient.invalidateQueries({ queryKey: supportKeys.messages(ticketId) })
      queryClient.invalidateQueries({ queryKey: supportKeys.tickets() })
      queryClient.invalidateQueries({ queryKey: supportKeys.stats() })
    },
    onError: () => {
      toast.error("Erro ao encerrar chamado.")
    },
  })
}

// ── Admin (TI) hooks ─────────────────────────────────────────────────

export const tiKeys = {
  all: ["ti"] as const,
  tickets: (status?: string) => [...tiKeys.all, "tickets", status ?? "all"] as const,
  ticket: (id: string) => [...tiKeys.all, "ticket", id] as const,
  messages: (id: string) => [...tiKeys.all, "messages", id] as const,
}

export function useTITicketsQuery(status?: import("../services/support.service").TicketStatus) {
  return useQuery({
    queryKey: tiKeys.tickets(status),
    queryFn: () => SupportService.admin.listAll(status),
    staleTime: 1000 * 30,
    refetchInterval: 15000,
  })
}

export function useTITicketQuery(id: string) {
  return useQuery({
    queryKey: tiKeys.ticket(id),
    queryFn: () => SupportService.admin.getById(id),
    staleTime: 1000 * 30,
  })
}

export function useTIMessagesQuery(ticketId: string) {
  return useQuery({
    queryKey: tiKeys.messages(ticketId),
    queryFn: () => SupportService.admin.listMessages(ticketId),
    refetchInterval: 5000,
    staleTime: 0,
  })
}

export function useSendTechMessageMutation(ticketId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (content: string) => SupportService.admin.sendMessage(ticketId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tiKeys.messages(ticketId) })
      queryClient.invalidateQueries({ queryKey: tiKeys.ticket(ticketId) })
      queryClient.invalidateQueries({ queryKey: tiKeys.tickets() })
    },
    onError: () => {
      toast.error("Erro ao enviar resposta.")
    },
  })
}

export function useUpdateTicketStatusMutation(ticketId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (status: import("../services/support.service").TicketStatus) =>
      SupportService.admin.updateStatus(ticketId, status),
    onSuccess: (ticket) => {
      toast.success(`Status atualizado para ${ticket.status}.`)
      queryClient.invalidateQueries({ queryKey: tiKeys.ticket(ticketId) })
      queryClient.invalidateQueries({ queryKey: tiKeys.tickets() })
      queryClient.invalidateQueries({ queryKey: tiKeys.messages(ticketId) })
    },
    onError: () => {
      toast.error("Erro ao atualizar status.")
    },
  })
}

export function useAssignToMeMutation(ticketId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => SupportService.admin.assignToMe(ticketId),
    onSuccess: () => {
      toast.success("Chamado atribuído a você.")
      queryClient.invalidateQueries({ queryKey: tiKeys.ticket(ticketId) })
      queryClient.invalidateQueries({ queryKey: tiKeys.tickets() })
    },
    onError: () => {
      toast.error("Erro ao atribuir chamado.")
    },
  })
}
