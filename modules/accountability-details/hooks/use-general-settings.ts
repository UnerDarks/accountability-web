import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import { useEffect, useState } from "react"

const MOCK_INITIAL: AccountabilityModel = {
  code: "ACC-2024-0042",
  title: "Viagem corporativa — São Paulo",
  description: "Despesas referentes à viagem de negócios realizada em março de 2024.",
  responsible: "Guilherme Soares",
  type: "travel",
  priority: "high",
  status: "in_progress",
  totalAmount: 15000,
  startDate: new Date("2024-03-01").getTime(),
  endDate: new Date("2024-03-31").getTime(),
}

export function useGeneralSettings(serverData?: AccountabilityModel) {
  const [values, setValues] = useState<AccountabilityModel>(serverData ?? MOCK_INITIAL)
  const [saved, setSaved] = useState<AccountabilityModel>(serverData ?? MOCK_INITIAL)

  useEffect(() => {
    if (serverData) {
      setValues(serverData)
      setSaved(serverData)
    }
  }, [serverData])

  const isDirty = JSON.stringify(values) !== JSON.stringify(saved)

  function setField<K extends keyof AccountabilityModel>(key: K, value: AccountabilityModel[K]) {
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
