"use client"

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Database,
  ExternalLink,
  Info,
  Lock,
  Mail,
  MessageSquare,
  Plug,
  RefreshCw,
  Server,
  Webhook,
  XCircle,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useState } from "react"

// ─── Types ─────────────────────────────────────────────────────────────────────

type IntegrationStatus = "active" | "inactive" | "error"

interface Integration {
  id: string
  name: string
  description: string
  detail: string
  icon: React.ElementType
  iconBg: string
  iconColor: string
  status: IntegrationStatus
  category: string
  version?: string
  endpoint?: string
  lastCheck?: string
}

// ─── Data ──────────────────────────────────────────────────────────────────────

const INTEGRATIONS: Integration[] = [
  {
    id: "google-cloud-storage",
    name: "Google Cloud Storage",
    description: "Armazenamento de documentos e arquivos enviados nas prestações de contas.",
    detail: "Bucket: accountability-files · Projeto: expense-accountability-system",
    icon: Cloud,
    iconBg: "bg-blue-50 dark:bg-blue-950/40",
    iconColor: "text-blue-600 dark:text-blue-400",
    status: "active",
    category: "Armazenamento",
    version: "v26.51.0 (BOM)",
    endpoint: "storage.googleapis.com",
    lastCheck: "há 2 min",
  },
  {
    id: "google-document-ai",
    name: "Google Document AI",
    description: "OCR e extração automática de dados de notas fiscais e recibos.",
    detail: "Região: us · Processadores: receipt, invoice",
    icon: Database,
    iconBg: "bg-violet-50 dark:bg-violet-950/40",
    iconColor: "text-violet-600 dark:text-violet-400",
    status: "active",
    category: "OCR / IA",
    version: "v26.51.0 (BOM)",
    endpoint: "documentai.googleapis.com",
    lastCheck: "há 2 min",
  },
  {
    id: "smtp-email",
    name: "SMTP — Gmail",
    description: "Envio de e-mails transacionais: aprovações, convites e redefinições de senha.",
    detail: "Host: smtp.gmail.com · Porta: 587 · TLS: ativo",
    icon: Mail,
    iconBg: "bg-amber-50 dark:bg-amber-950/40",
    iconColor: "text-amber-600 dark:text-amber-400",
    status: "active",
    category: "Notificações",
    endpoint: "smtp.gmail.com:587",
    lastCheck: "há 5 min",
  },
  {
    id: "rabbitmq",
    name: "RabbitMQ",
    description: "Mensageria assíncrona para eventos de aprovação, rejeição e OCR.",
    detail: "Host: localhost:5672 · Prefetch: 10 · Filas: 10 (5 principais + 5 DLQ)",
    icon: Webhook,
    iconBg: "bg-orange-50 dark:bg-orange-950/40",
    iconColor: "text-orange-600 dark:text-orange-400",
    status: "active",
    category: "Mensageria",
    version: "3.x",
    endpoint: "localhost:5672",
    lastCheck: "há 1 min",
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    description: "Banco de dados relacional principal da aplicação.",
    detail: "Host: localhost:5432 · DB: accountability · Usuário: domani",
    icon: Server,
    iconBg: "bg-sky-50 dark:bg-sky-950/40",
    iconColor: "text-sky-600 dark:text-sky-400",
    status: "active",
    category: "Banco de Dados",
    version: "16",
    endpoint: "localhost:5432",
    lastCheck: "há 30 s",
  },
  {
    id: "jwt-auth",
    name: "JWT / Autenticação",
    description: "Tokens de acesso e refresh com rotação automática e blacklist de sessões.",
    detail: "Access: 15 min · Refresh: 7 dias · Admin: 8 h",
    icon: Lock,
    iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    status: "active",
    category: "Segurança",
    version: "JJWT 0.13.0",
    lastCheck: "há 1 min",
  },
  {
    id: "totp-2fa",
    name: "TOTP — 2FA",
    description: "Autenticação de dois fatores baseada em tempo (RFC 6238).",
    detail: "Lib: dev.samstevens.totp 1.7.1 · Compatível com Google Authenticator",
    icon: MessageSquare,
    iconBg: "bg-pink-50 dark:bg-pink-950/40",
    iconColor: "text-pink-600 dark:text-pink-400",
    status: "inactive",
    category: "Segurança",
    version: "1.7.1",
    lastCheck: "—",
  },
]

// ─── Status config ──────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<IntegrationStatus, {
  label: string
  badgeClass: string
  dotClass: string
  icon: React.ElementType
}> = {
  active: {
    label: "Ativo",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
    icon: CheckCircle2,
  },
  inactive: {
    label: "Inativo",
    badgeClass: "border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800/30 dark:text-gray-400",
    dotClass: "bg-gray-400",
    icon: XCircle,
  },
  error: {
    label: "Com problema",
    badgeClass: "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400",
    dotClass: "bg-red-500 animate-pulse",
    icon: AlertTriangle,
  },
}

// ─── Summary card ───────────────────────────────────────────────────────────────

function SummaryCard({
  label,
  count,
  icon: Icon,
  color,
}: {
  label: string
  count: number
  icon: React.ElementType
  color: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3.5 shadow-sm">
      <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", color)}>
        <Icon size={16} />
      </div>
      <div>
        <p className="text-2xl font-bold leading-none">{count}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}

// ─── Integration card ───────────────────────────────────────────────────────────

function IntegrationCard({ item }: { item: Integration }) {
  const Icon   = item.icon
  const status = STATUS_CONFIG[item.status]
  const StatusIcon = status.icon

  return (
    <div className="group flex items-start gap-4 rounded-xl border bg-card px-5 py-4 shadow-sm transition-colors hover:border-primary/30 hover:bg-accent/30">
      {/* Icon */}
      <div className={cn(
        "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
        item.iconBg,
      )}>
        <Icon size={18} className={item.iconColor} />
      </div>

      {/* Body */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">{item.name}</p>
          <Badge variant="outline" className={cn("h-5 text-[10px] px-1.5 shrink-0", status.badgeClass)}>
            <span className={cn("mr-1 size-1.5 rounded-full inline-block", status.dotClass)} />
            {status.label}
          </Badge>
          {item.version && (
            <span className="text-[10px] text-muted-foreground">{item.version}</span>
          )}
        </div>

        <p className="text-xs text-muted-foreground">{item.description}</p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
          {item.endpoint && (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground/80">
              <Activity size={10} />
              {item.endpoint}
            </span>
          )}
          <span className="text-[11px] text-muted-foreground/60">{item.detail}</span>
        </div>
      </div>

      {/* Right side */}
      <div className="flex shrink-0 flex-col items-end gap-2">
        <StatusIcon
          size={15}
          className={cn(
            item.status === "active"   && "text-emerald-500",
            item.status === "inactive" && "text-gray-400",
            item.status === "error"    && "text-red-500",
          )}
        />
        {item.lastCheck && item.lastCheck !== "—" && (
          <span className="text-[10px] text-muted-foreground/50">
            verificado {item.lastCheck}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Page ───────────────────────────────────────────────────────────────────────

export default function IntegrationsPage() {
  const [refreshing, setRefreshing] = useState(false)

  const active   = INTEGRATIONS.filter((i) => i.status === "active").length
  const inactive = INTEGRATIONS.filter((i) => i.status === "inactive").length
  const errors   = INTEGRATIONS.filter((i) => i.status === "error").length

  function handleRefresh() {
    setRefreshing(true)
    setTimeout(() => setRefreshing(false), 1200)
  }

  const grouped = INTEGRATIONS.reduce<Record<string, Integration[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {})

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <Plug className="size-5 text-primary" />
            Integrações
          </h1>
          <p className="text-sm text-muted-foreground">
            Serviços externos conectados ao sistema. Configure as variáveis de ambiente para ativar ou trocar integrações.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
          Verificar status
        </Button>
      </div>

      {/* ── Summary ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard
          label="Total"
          count={INTEGRATIONS.length}
          icon={Plug}
          color="bg-primary/10 text-primary"
        />
        <SummaryCard
          label="Ativos"
          count={active}
          icon={CheckCircle2}
          color="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <SummaryCard
          label="Inativos"
          count={inactive}
          icon={XCircle}
          color="bg-gray-500/10 text-gray-500"
        />
        <SummaryCard
          label="Com problema"
          count={errors}
          icon={AlertTriangle}
          color="bg-red-500/10 text-red-600 dark:text-red-400"
        />
      </div>

      {/* ── Info banner ── */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-900/50 dark:bg-amber-950/20">
        <Info size={14} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <p className="text-amber-800 dark:text-amber-300">
          As integrações são configuradas via variáveis de ambiente no servidor.
          Alterações requerem redeploy da aplicação.
        </p>
      </div>

      {/* ── Groups ── */}
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              {category}
            </p>
            <span className="text-[10px] text-muted-foreground/40">({items.length})</span>
          </div>
          <div className="space-y-2">
            {items.map((item) => (
              <IntegrationCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      ))}

      {/* ── Footer ── */}
      <div className="flex items-center justify-between rounded-xl border border-dashed px-5 py-4">
        <div>
          <p className="text-xs font-medium">Precisa adicionar uma nova integração?</p>
          <p className="text-xs text-muted-foreground">
            Entre em contato com a equipe de TI para configurar novos serviços.
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 shrink-0" render={<a href="mailto:ti@domanitech.com" />}>
          <ExternalLink size={13} />
          Contato TI
        </Button>
      </div>
    </div>
  )
}
