import { useEffect, useState } from "react"

export type NotificationSettingsModel = {
  // Eventos
  onSubmit: boolean
  onApprove: boolean
  onReject: boolean
  onMissingDocument: boolean
  // Canais
  channelEmail: boolean
  channelInApp: boolean
}

const INITIAL: NotificationSettingsModel = {
  onSubmit: true,
  onApprove: true,
  onReject: true,
  onMissingDocument: false,
  channelEmail: true,
  channelInApp: true,
}

export function useNotificationSettings(serverData?: NotificationSettingsModel) {
  const [values, setValues] = useState<NotificationSettingsModel>(serverData ?? INITIAL)
  const [saved, setSaved] = useState<NotificationSettingsModel>(serverData ?? INITIAL)

  useEffect(() => {
    if (serverData) {
      setValues(serverData)
      setSaved(serverData)
    }
  }, [serverData])

  const isDirty = JSON.stringify(values) !== JSON.stringify(saved)

  const noChannelActive = !values.channelEmail && !values.channelInApp

  function setField<K extends keyof NotificationSettingsModel>(
    key: K,
    value: NotificationSettingsModel[K]
  ) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function reset() {
    setValues(saved)
  }

  function save() {
    setSaved(values)
    return values
  }

  return { values, setField, isDirty, noChannelActive, reset, save }
}
