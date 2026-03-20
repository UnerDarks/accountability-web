import { useEffect, useState } from "react"

export type ValidationMode = "block" | "warn"

export type ValidationSettingsModel = {
  mode: ValidationMode
  blockWithoutDocuments: boolean
  requireDocumentPerExpense: boolean
  blockDuplicateDocuments: boolean
  disallowZeroValue: boolean
  validateDates: boolean
  requireAllFields: boolean
}

const INITIAL: ValidationSettingsModel = {
  mode: "block",
  blockWithoutDocuments: true,
  requireDocumentPerExpense: false,
  blockDuplicateDocuments: true,
  disallowZeroValue: true,
  validateDates: true,
  requireAllFields: false,
}

export function useValidationSettings(serverData?: ValidationSettingsModel) {
  const [values, setValues] = useState<ValidationSettingsModel>(serverData ?? INITIAL)
  const [saved, setSaved] = useState<ValidationSettingsModel>(serverData ?? INITIAL)

  useEffect(() => {
    if (serverData) {
      setValues(serverData)
      setSaved(serverData)
    }
  }, [serverData])

  const isDirty = JSON.stringify(values) !== JSON.stringify(saved)

  function setField<K extends keyof ValidationSettingsModel>(
    key: K,
    value: ValidationSettingsModel[K]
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

  return { values, setField, isDirty, reset, save }
}
