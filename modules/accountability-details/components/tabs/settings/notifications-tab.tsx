"use client"

import { AnimatePresence, motion } from "framer-motion"
import {
  Bell,
  BellOff,
  CheckCircle,
  Mail,
  Monitor,
  Send,
  TriangleAlert,
  XCircle,
} from "lucide-react"
import { NotificationSettingsModel } from "../../../hooks/use-notification-settings"
import { Divider, Section, SectionTitle, SwitchRow } from "./settings-ui"

interface Props {
  values: NotificationSettingsModel
  noChannelActive: boolean
  setField: <K extends keyof NotificationSettingsModel>(
    key: K,
    value: NotificationSettingsModel[K]
  ) => void
}

// ─── NoChannelWarning ─────────────────────────────────────────────────────────

function NoChannelWarning() {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="overflow-hidden"
    >
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Selecione pelo menos um canal para que as notificações sejam entregues.
        </span>
      </div>
    </motion.div>
  )
}

// ─── NotificationsTab ─────────────────────────────────────────────────────────

export function NotificationsTab({ values, noChannelActive, setField }: Props) {
  return (
    <div className="space-y-6">
      {/* Eventos */}
      <Section>
        <SectionTitle>Eventos</SectionTitle>

        <SwitchRow
          icon={<Send className="h-4 w-4" />}
          label="Notificar ao enviar"
          description="Dispara notificação quando o relatório é enviado para análise"
          checked={values.onSubmit}
          onCheckedChange={(v) => setField("onSubmit", v)}
        />

        <Divider />

        <SwitchRow
          icon={<CheckCircle className="h-4 w-4" />}
          label="Notificar ao aprovar"
          description="Dispara notificação quando o relatório é aprovado"
          checked={values.onApprove}
          onCheckedChange={(v) => setField("onApprove", v)}
        />

        <Divider />

        <SwitchRow
          icon={<XCircle className="h-4 w-4" />}
          label="Notificar ao reprovar"
          description="Dispara notificação quando o relatório é reprovado"
          checked={values.onReject}
          onCheckedChange={(v) => setField("onReject", v)}
        />

        <Divider />

        <SwitchRow
          icon={<BellOff className="h-4 w-4" />}
          label="Notificar ausência de documentos"
          description="Dispara notificação quando houver pendências de documentos"
          checked={values.onMissingDocument}
          onCheckedChange={(v) => setField("onMissingDocument", v)}
        />
      </Section>

      {/* Canais */}
      <Section>
        <SectionTitle>Canais</SectionTitle>

        <AnimatePresence initial={false}>
          {noChannelActive && <NoChannelWarning key="warning" />}
        </AnimatePresence>

        <SwitchRow
          icon={<Mail className="h-4 w-4" />}
          label="Email"
          description="Enviar notificações por email para o responsável"
          checked={values.channelEmail}
          onCheckedChange={(v) => setField("channelEmail", v)}
        />

        <Divider />

        <SwitchRow
          icon={<Monitor className="h-4 w-4" />}
          label="No sistema"
          description="Exibir notificações dentro da aplicação"
          checked={values.channelInApp}
          onCheckedChange={(v) => setField("channelInApp", v)}
        />
      </Section>
    </div>
  )
}
