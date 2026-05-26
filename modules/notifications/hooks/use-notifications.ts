"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { NotificationService } from "../services/notification.service"

export const notificationKeys = {
  all:   ["notifications"] as const,
  list:  (page: number) => ["notifications", "list", page] as const,
  unread: ()            => ["notifications", "unread-count"] as const,
}

export function useNotificationsQuery(page = 0) {
  return useQuery({
    queryKey: notificationKeys.list(page),
    queryFn:  () => NotificationService.list(page),
    staleTime: 30_000,
  })
}

export function useUnreadCountQuery() {
  return useQuery({
    queryKey: notificationKeys.unread(),
    queryFn:  NotificationService.unreadCount,
    staleTime: 15_000,
    refetchInterval: 30_000, // poll every 30s
  })
}

export function useMarkAsReadMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => NotificationService.markAsRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notificationKeys.all })
      qc.invalidateQueries({ queryKey: notificationKeys.unread() })
    },
  })
}

export function useMarkAllAsReadMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: NotificationService.markAllAsRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notificationKeys.all })
      qc.invalidateQueries({ queryKey: notificationKeys.unread() })
    },
  })
}
