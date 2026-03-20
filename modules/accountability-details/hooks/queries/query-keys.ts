export const accountabilityKeys = {
  all: ["accountability"] as const,
  detail: (id: string) => [...accountabilityKeys.all, id] as const,
  general: (id: string) => [...accountabilityKeys.detail(id), "general"] as const,
  historic:  (id: string) => [...accountabilityKeys.detail(id), "historic"]  as const,
  comments:  (id: string) => [...accountabilityKeys.detail(id), "comments"] as const,
  overview:  (id: string) => [...accountabilityKeys.detail(id), "overview"]  as const,
  reportDetails: (id: string) => [...accountabilityKeys.detail(id), "report-details"] as const,
  settings: {
    documents: (id: string) => [...accountabilityKeys.detail(id), "settings", "documents"] as const,
    validations: (id: string) => [...accountabilityKeys.detail(id), "settings", "validations"] as const,
    notifications: (id: string) => [...accountabilityKeys.detail(id), "settings", "notifications"] as const,
  },
  folders: (id: string) => [...accountabilityKeys.detail(id), "folders"] as const,
  files: (folderId: string) => ["files", folderId] as const,
}
