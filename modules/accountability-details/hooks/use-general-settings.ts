import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import { useEffect, useState } from "react"

const MOCK_INITIAL: AccountabilityModel = {
  id: "",
  userId: "",
  username: "",
  code: "ACC-2024-0042",
  title: "Viagem corporativa — São Paulo",
  description: "Despesas referentes à viagem de negócios realizada em março de 2024.",
  responsibleName: "Guilherme Soares",
  type: "travel",
  priority: "high",
  status: "DRAFT",
  totalAmount: 15000,
  documentCount: 0,
  startDate: new Date("2024-03-01").getTime(),
  endDate: new Date("2024-03-31").getTime(),
  createdAt: 0,
  updatedAt: 0,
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
