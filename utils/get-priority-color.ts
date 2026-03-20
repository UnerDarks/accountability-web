export function getPriorityColor(priority: string) {
  switch (priority?.toLowerCase()) {
    case "urgent":
      return "text-red-600"
    case "high":
    case "alta":
      return "text-red-500"
    case "medium":
    case "média":
      return "text-yellow-500"
    case "low":
    case "baixa":
      return "text-green-500"
    default:
      return "text-muted-foreground"
  }
}

/** Map English priority value → Portuguese display label */
export function getPriorityLabel(priority: string): string {
  switch (priority?.toLowerCase()) {
    case "urgent":
      return "Urgente"
    case "high":
      return "Alta"
    case "medium":
      return "Média"
    case "low":
      return "Baixa"
    default:
      return priority ?? "—"
  }
}
