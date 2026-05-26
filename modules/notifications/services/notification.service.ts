import { api } from "@/lib/axios"
import { NotificationModel, NotificationPage } from "../model/NotificationModel"

export const NotificationService = {
  async list(page = 0, size = 20): Promise<NotificationPage> {
    const { data } = await api.get<NotificationPage>("/notifications", {
      params: { page, size },
    })
    return data
  },

  async unreadCount(): Promise<number> {
    const { data } = await api.get<number>("/notifications/unread-count")
    return data
  },

  async markAsRead(id: string): Promise<NotificationModel> {
    const { data } = await api.patch<NotificationModel>(`/notifications/${id}/read`)
    return data
  },

  async markAllAsRead(): Promise<void> {
    await api.patch("/notifications/read-all")
  },
}
