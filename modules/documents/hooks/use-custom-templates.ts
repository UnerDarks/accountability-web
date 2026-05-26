"use client"

import { useEffect, useState, useCallback } from "react"

export type CustomField = {
  key: string
  label: string
  placeholder?: string
  required?: boolean
}

export type CustomTemplate = {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  content: string        // HTML string com {{placeholders}}
  extraFields: CustomField[]
  createdAt: string
}

const STORAGE_KEY      = "documents:custom-templates"
const ONBOARDING_KEY   = "documents:onboarding-seen"

function load(): CustomTemplate[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
  } catch {
    return []
  }
}

function persist(templates: CustomTemplate[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
}

export function useCustomTemplates() {
  const [templates, setTemplates] = useState<CustomTemplate[]>([])

  useEffect(() => {
    setTemplates(load())
  }, [])

  const add = useCallback((tpl: Omit<CustomTemplate, "id" | "createdAt">) => {
    const newTpl: CustomTemplate = {
      ...tpl,
      id: `custom-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    setTemplates((prev) => {
      const updated = [...prev, newTpl]
      persist(updated)
      return updated
    })
    return newTpl
  }, [])

  const update = useCallback((id: string, data: Omit<CustomTemplate, "id" | "createdAt">) => {
    setTemplates((prev) => {
      const updated = prev.map((t) =>
        t.id === id ? { ...t, ...data } : t
      )
      persist(updated)
      return updated
    })
  }, [])

  const duplicate = useCallback((id: string) => {
    setTemplates((prev) => {
      const original = prev.find((t) => t.id === id)
      if (!original) return prev
      const copy: CustomTemplate = {
        ...original,
        id: `custom-${Date.now()}`,
        title: `${original.title} (cópia)`,
        createdAt: new Date().toISOString(),
      }
      const updated = [...prev, copy]
      persist(updated)
      return updated
    })
  }, [])

  const remove = useCallback((id: string) => {
    setTemplates((prev) => {
      const updated = prev.filter((t) => t.id !== id)
      persist(updated)
      return updated
    })
  }, [])

  /** Export all templates as a downloadable JSON file. */
  const exportAll = useCallback(() => {
    const current = load()
    if (current.length === 0) return
    const blob = new Blob([JSON.stringify(current, null, 2)], { type: "application/json" })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement("a")
    a.href     = url
    a.download = `templates-accountability-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  /** Import templates from a JSON file. Existing IDs are skipped to avoid duplicates. */
  const importFromFile = useCallback((file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const parsed: CustomTemplate[] = JSON.parse(e.target?.result as string)
          if (!Array.isArray(parsed)) throw new Error("Formato inválido")

          setTemplates((prev) => {
            const existingIds = new Set(prev.map((t) => t.id))
            const newOnes     = parsed.filter((t) => !existingIds.has(t.id))
            const updated     = [...prev, ...newOnes]
            persist(updated)
            resolve(newOnes.length)
            return updated
          })
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = () => reject(new Error("Erro ao ler arquivo"))
      reader.readAsText(file)
    })
  }, [])

  const hasSeenOnboarding = useCallback((): boolean => {
    if (typeof window === "undefined") return false
    return localStorage.getItem(ONBOARDING_KEY) === "true"
  }, [])

  const markOnboardingSeen = useCallback(() => {
    localStorage.setItem(ONBOARDING_KEY, "true")
  }, [])

  return {
    templates,
    add,
    update,
    duplicate,
    remove,
    exportAll,
    importFromFile,
    hasSeenOnboarding,
    markOnboardingSeen,
  }
}
