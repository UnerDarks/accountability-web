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

const STORAGE_KEY = "documents:custom-templates"

function load(): CustomTemplate[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
  } catch {
    return []
  }
}

function save(templates: CustomTemplate[]) {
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
      save(updated)
      return updated
    })
    return newTpl
  }, [])

  const remove = useCallback((id: string) => {
    setTemplates((prev) => {
      const updated = prev.filter((t) => t.id !== id)
      save(updated)
      return updated
    })
  }, [])

  const update = useCallback((id: string, data: Partial<CustomTemplate>) => {
    setTemplates((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, ...data } : t))
      save(updated)
      return updated
    })
  }, [])

  const hasSeenOnboarding = useCallback((): boolean => {
    if (typeof window === "undefined") return false
    return localStorage.getItem("documents:onboarding-seen") === "true"
  }, [])

  const markOnboardingSeen = useCallback(() => {
    localStorage.setItem("documents:onboarding-seen", "true")
  }, [])

  return { templates, add, remove, update, hasSeenOnboarding, markOnboardingSeen }
}
