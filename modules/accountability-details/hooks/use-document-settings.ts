import { useEffect, useState } from "react"

export type OrganizeBy = "date" | "category"

export type DocumentSettingsModel = {
  requireDocument: boolean
  allowSendWithoutReceipt: boolean
  autoOrganize: boolean
  organizeBy: OrganizeBy
}

const INITIAL: DocumentSettingsModel = {
  requireDocument: true,
  allowSendWithoutReceipt: false,
  autoOrganize: false,
  organizeBy: "date",
}

export function useDocumentSettings(serverData?: DocumentSettingsModel) {
  const [values, setValues] = useState<DocumentSettingsModel>(serverData ?? INITIAL)
  const [saved, setSaved] = useState<DocumentSettingsModel>(serverData ?? INITIAL)

  useEffect(() => {
    if (serverData) {
      setValues(serverData)
      setSaved(serverData)
    }
  }, [serverData])

  const isDirty = JSON.stringify(values) !== JSON.stringify(saved)

  function setField<K extends keyof DocumentSettingsModel>(
    key: K,
    value: DocumentSettingsModel[K]
  ) {
    setValues((prev) => {
      const next = { ...prev, [key]: value }

      // Se "documento obrigatório" for ativado, força "permitir sem nota" para false
      if (key === "requireDocument" && value === true) {
        next.allowSendWithoutReceipt = false
      }

      // Se "organização automática" for desativada, reseta "organizar por" para default
      if (key === "autoOrganize" && value === false) {
        next.organizeBy = "date"
      }

      return next
    })
  }

  function reset() {
    setValues(saved)
  }

  function save() {
    setSaved(values)
    return values
  }

  return { values, setField, isDirty, reset, save }
}
