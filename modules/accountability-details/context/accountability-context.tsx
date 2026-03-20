"use client"

import { createContext, useContext } from "react"
import { useDocumentSettings } from "../hooks/use-document-settings"
import { useGeneralSettings } from "../hooks/use-general-settings"
import { useNotificationSettings } from "../hooks/use-notification-settings"
import { useValidationSettings } from "../hooks/use-validation-settings"
import { useGeneralSettingsQuery } from "../hooks/queries/use-general-settings-query"
import { useDocumentSettingsQuery } from "../hooks/queries/use-document-settings-query"
import { useValidationSettingsQuery } from "../hooks/queries/use-validation-settings-query"
import { useNotificationSettingsQuery } from "../hooks/queries/use-notification-settings-query"
import { useUpdateGeneralSettings } from "../hooks/mutations/use-update-general-settings"
import { useUpdateDocumentSettings } from "../hooks/mutations/use-update-document-settings"
import { useUpdateValidationSettings } from "../hooks/mutations/use-update-validation-settings"
import { useUpdateNotificationSettings } from "../hooks/mutations/use-update-notification-settings"

interface AccountabilityContextValue {
  id: string
  general: ReturnType<typeof useGeneralSettings>
  documents: ReturnType<typeof useDocumentSettings>
  validations: ReturnType<typeof useValidationSettings>
  notifications: ReturnType<typeof useNotificationSettings>
  isDirty: boolean
  isLoading: boolean
  saveAll: () => Promise<void>
  resetAll: () => void
}

const AccountabilityContext = createContext<AccountabilityContextValue | null>(null)

export function useAccountability() {
  const ctx = useContext(AccountabilityContext)
  if (!ctx) throw new Error("useAccountability must be used inside AccountabilityProvider")
  return ctx
}

interface ProviderProps {
  id: string
  children: React.ReactNode
}

export function AccountabilityProvider({ id, children }: ProviderProps) {
  // Queries
  const generalQuery = useGeneralSettingsQuery(id)
  const documentQuery = useDocumentSettingsQuery(id)
  const validationQuery = useValidationSettingsQuery(id)
  const notificationQuery = useNotificationSettingsQuery(id)

  // Form state initialized from / synced with server data
  const general = useGeneralSettings(generalQuery.data)
  const documents = useDocumentSettings(documentQuery.data)
  const validations = useValidationSettings(validationQuery.data)
  const notifications = useNotificationSettings(notificationQuery.data)

  // Mutations
  const updateGeneral = useUpdateGeneralSettings()
  const updateDocuments = useUpdateDocumentSettings()
  const updateValidations = useUpdateValidationSettings()
  const updateNotifications = useUpdateNotificationSettings()

  const isDirty = general.isDirty || documents.isDirty || validations.isDirty || notifications.isDirty
  const isLoading = generalQuery.isLoading || documentQuery.isLoading || validationQuery.isLoading || notificationQuery.isLoading

  async function saveAll() {
    await Promise.all([
      updateGeneral.mutateAsync({ id, data: general.values }),
      updateDocuments.mutateAsync({ id, data: documents.values }),
      updateValidations.mutateAsync({ id, data: validations.values }),
      updateNotifications.mutateAsync({ id, data: notifications.values }),
    ])
    general.save()
    documents.save()
    validations.save()
    notifications.save()
  }

  function resetAll() {
    general.reset()
    documents.reset()
    validations.reset()
    notifications.reset()
  }

  return (
    <AccountabilityContext.Provider value={{ id, general, documents, validations, notifications, isDirty, isLoading, saveAll, resetAll }}>
      {children}
    </AccountabilityContext.Provider>
  )
}
