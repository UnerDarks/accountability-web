import { LucideIcon } from "lucide-react"

interface StatusCardProps {
  title: string
  value: number
  description: string
  icon: LucideIcon
  color: string
}

export function StatusCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: StatusCardProps) {
  return (
    <div className="group flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${color}`}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>

        <p className="text-2xl font-bold tracking-tight">{value}</p>

        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}