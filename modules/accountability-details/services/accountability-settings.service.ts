import { api } from "@/lib/axios"
import { DocumentSettingsModel } from "../hooks/use-document-settings"
import { ValidationSettingsModel } from "../hooks/use-validation-settings"
import { NotificationSettingsModel } from "../hooks/use-notification-settings"

export const AccountabilitySettingsService = {
  // Documents
  async getDocumentSettings(id: string): Promise<DocumentSettingsModel> {
    const { data } = await api.get<DocumentSettingsModel>(`/accountabilities/${id}/settings/documents`)
    return data
  },

  async updateDocumentSettings(id: string, payload: Partial<DocumentSettingsModel>): Promise<DocumentSettingsModel> {
    const { data } = await api.put<DocumentSettingsModel>(`/accountabilities/${id}/settings/documents`, payload)
    return data
  },

  // Validations
  async getValidationSettings(id: string): Promise<ValidationSettingsModel> {
    const { data } = await api.get<ValidationSettingsModel>(`/accountabilities/${id}/settings/validations`)
    return data
  },

  async updateValidationSettings(id: string, payload: Partial<ValidationSettingsModel>): Promise<ValidationSettingsModel> {
    const { data } = await api.put<ValidationSettingsModel>(`/accountabilities/${id}/settings/validations`, payload)
    return data
  },

  // Notifications
  async getNotificationSettings(id: string): Promise<NotificationSettingsModel> {
    const { data } = await api.get<NotificationSettingsModel>(`/accountabilities/${id}/settings/notifications`)
    return data
  },

  async updateNotificationSettings(id: string, payload: Partial<NotificationSettingsModel>): Promise<NotificationSettingsModel> {
    const { data } = await api.put<NotificationSettingsModel>(`/accountabilities/${id}/settings/notifications`, payload)
    return data
  },
}
