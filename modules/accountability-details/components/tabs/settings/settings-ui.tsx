"use client"

import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Section ─────────────────────────────────────────────────────────────────

export function Section({ children }: { children: React.ReactNode }) {
  return (
    <section className="space-y-5 rounded-2xl border bg-background p-6 shadow-sm">
      {children}
    </section>
  )
}

// ─── SectionTitle ─────────────────────────────────────────────────────────────

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center">
      <h4 className="text-sm font-semibold tracking-tight">{children}</h4>
      <div className="ml-4 h-px flex-1 bg-border" />
    </div>
  )
}

// ─── Divider ──────────────────────────────────────────────────────────────────

export function Divider() {
  return <div className="h-px bg-border" />
}

// ─── Field ────────────────────────────────────────────────────────────────────

interface FieldProps {
  label: string
  description?: string
  children: React.ReactNode
}

export function Field({ label, description, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  )
}

// ─── SwitchRow ────────────────────────────────────────────────────────────────

export interface SwitchRowProps {
  label: string
  description: string
  checked: boolean
  onCheckedChange: (v: boolean) => void
  /** Ícone opcional à esquerda do label */
  icon?: React.ReactNode
  /** Desabilita o switch e aplica opacity */
  disabled?: boolean
  /** Substitui a description quando disabled=true */
  disabledReason?: string
  /** Exibe badge "apenas aviso" quando true e checked */
  warnOnly?: boolean
}

export function SwitchRow({
  label,
  description,
  checked,
  onCheckedChange,
  icon,
  disabled,
  disabledReason,
  warnOnly,
}: SwitchRowProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-6 transition-opacity",
        disabled && "opacity-50"
      )}
    >
      <div className="flex flex-1 items-start gap-3">
        {icon && (
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            {icon}
          </div>
        )}

        <div className="flex-1 space-y-0.5">
          <div className="flex items-center gap-2">
            <Label className="cursor-pointer text-sm font-medium leading-snug">
              {label}
            </Label>

            {warnOnly && checked && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-400">
                <AlertTriangle className="h-2.5 w-2.5" />
                apenas aviso
              </span>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            {disabled && disabledReason ? disabledReason : description}
          </p>
        </div>
      </div>

      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={label}
      />
    </div>
  )
}
