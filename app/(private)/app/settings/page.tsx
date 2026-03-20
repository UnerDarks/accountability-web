"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import {
  User,
  Lock,
  Bell,
  Palette,
  Eye,
  EyeOff,
  Save,
  Monitor,
  Moon,
  Sun,
  Phone,
  Mail,
  ShieldCheck,
  Check,
} from "lucide-react"
import {
  useMeQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
} from "@/modules/settings/hooks/use-settings-queries"

/* ── Section wrapper ───────────────────────────────────────────── */

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Icon size={15} className="text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  )
}

/* ── Field label + input ───────────────────────────────────────── */

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  )
}

/* ── Theme card ────────────────────────────────────────────────── */

function ThemeCard({
  value,
  current,
  onClick,
  icon: Icon,
  label,
  preview,
}: {
  value: string
  current: string | undefined
  onClick: () => void
  icon: React.ElementType
  label: string
  preview: React.ReactNode
}) {
  const active = current === value
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border-2 transition-all",
        active ? "border-primary" : "border-border hover:border-primary/40",
      )}
    >
      <div className="h-20 w-full">{preview}</div>
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-1.5">
          <Icon size={13} className={active ? "text-primary" : "text-muted-foreground"} />
          <span className={cn("text-xs font-medium", active ? "text-primary" : "text-foreground")}>
            {label}
          </span>
        </div>
        {active && (
          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-primary">
            <Check size={9} className="text-primary-foreground" />
          </div>
        )}
      </div>
    </button>
  )
}

/* ── Notification toggle ───────────────────────────────────────── */

function NotifToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none",
          checked ? "bg-primary" : "bg-muted-foreground/30",
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-[2px]",
          )}
        />
      </button>
    </div>
  )
}

/* ── Page ──────────────────────────────────────────────────────── */

export default function SettingsPage() {
  const { data: me, isLoading } = useMeQuery()
  const updateProfile = useUpdateProfileMutation()
  const changePassword = useChangePasswordMutation()
  const { theme, setTheme } = useTheme()

  /* profile form */
  const [username, setUsername] = useState("")
  const [phone, setPhone]       = useState("")

  useEffect(() => {
    if (me) {
      setUsername(me.username)
      setPhone(me.phone ?? "")
    }
  }, [me])

  /* password form */
  const [currentPw, setCurrentPw] = useState("")
  const [newPw, setNewPw]         = useState("")
  const [confirmPw, setConfirmPw] = useState("")
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew]         = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  /* notification prefs (local state — no backend yet) */
  const [notif, setNotif] = useState({
    ticketUpdates: true,
    weeklyDigest:  false,
    systemAlerts:  true,
  })

  /* profile submit */
  function handleSaveProfile() {
    if (!username.trim()) return
    updateProfile.mutate({ username: username.trim(), phone: phone.trim() || undefined })
  }

  /* password submit */
  function handleChangePassword() {
    if (!currentPw || !newPw || newPw !== confirmPw) return
    changePassword.mutate(
      { currentPassword: currentPw, newPassword: newPw },
      {
        onSuccess: () => {
          setCurrentPw("")
          setNewPw("")
          setConfirmPw("")
        },
      },
    )
  }

  const pwMismatch = confirmPw.length > 0 && newPw !== confirmPw
  const pwValid    = currentPw.length > 0 && newPw.length >= 6 && !pwMismatch

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Configurações</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie suas informações pessoais, segurança e preferências.
        </p>
      </div>

      {/* ── Perfil ── */}
      <Section
        icon={User}
        title="Perfil"
        description="Seu nome e informações de contato"
      >
        <div className="space-y-4">
          {/* Avatar row */}
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
              {isLoading ? (
                <Skeleton className="h-14 w-14 rounded-full" />
              ) : (
                (me?.username ?? "?").charAt(0).toUpperCase()
              )}
            </div>
            <div>
              {isLoading ? (
                <>
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="mt-1 h-3 w-40" />
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold">{me?.username}</p>
                  <p className="text-xs text-muted-foreground">{me?.email}</p>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Nome">
              {isLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Seu nome"
                  className="text-sm"
                  maxLength={100}
                />
              )}
            </Field>

            <Field label="E-mail">
              <div className="relative">
                <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                {isLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Input
                    value={me?.email ?? ""}
                    readOnly
                    disabled
                    className="pl-8 text-sm opacity-60"
                  />
                )}
              </div>
            </Field>

            <Field label="Telefone">
              <div className="relative">
                <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                {isLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 9 0000-0000"
                    className="pl-8 text-sm"
                    maxLength={20}
                  />
                )}
              </div>
            </Field>
          </div>

          <div className="flex justify-end pt-1">
            <Button
              size="sm"
              className="gap-2"
              onClick={handleSaveProfile}
              disabled={updateProfile.isPending || isLoading || !username.trim()}
            >
              <Save size={13} />
              {updateProfile.isPending ? "Salvando..." : "Salvar perfil"}
            </Button>
          </div>
        </div>
      </Section>

      {/* ── Segurança ── */}
      <Section
        icon={ShieldCheck}
        title="Segurança"
        description="Altere sua senha de acesso"
      >
        <div className="space-y-4">
          <Field label="Senha atual">
            <div className="relative">
              <Input
                type={showCurrent ? "text" : "password"}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Digite sua senha atual"
                className="pr-9 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Nova senha">
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="pr-9 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {newPw.length > 0 && newPw.length < 6 && (
                <p className="text-[10px] text-destructive">Mínimo 6 caracteres</p>
              )}
            </Field>

            <Field label="Confirmar nova senha">
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="Repita a nova senha"
                  className={cn("pr-9 text-sm", pwMismatch && "border-destructive")}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {pwMismatch && (
                <p className="text-[10px] text-destructive">As senhas não coincidem</p>
              )}
            </Field>
          </div>

          <div className="flex justify-end pt-1">
            <Button
              size="sm"
              className="gap-2"
              onClick={handleChangePassword}
              disabled={!pwValid || changePassword.isPending}
            >
              <Lock size={13} />
              {changePassword.isPending ? "Alterando..." : "Alterar senha"}
            </Button>
          </div>
        </div>
      </Section>

      {/* ── Aparência ── */}
      <Section
        icon={Palette}
        title="Aparência"
        description="Escolha o tema da interface"
      >
        <div className="grid grid-cols-3 gap-3">
          <ThemeCard
            value="light"
            current={theme}
            onClick={() => setTheme("light")}
            icon={Sun}
            label="Claro"
            preview={
              <div className="flex h-full w-full flex-col gap-1 bg-white p-2">
                <div className="h-2 w-12 rounded bg-gray-200" />
                <div className="flex gap-1 pt-1">
                  <div className="h-10 w-8 rounded bg-gray-100" />
                  <div className="flex-1 space-y-1">
                    <div className="h-2 w-full rounded bg-gray-100" />
                    <div className="h-2 w-3/4 rounded bg-gray-100" />
                    <div className="h-2 w-1/2 rounded bg-gray-100" />
                  </div>
                </div>
              </div>
            }
          />
          <ThemeCard
            value="dark"
            current={theme}
            onClick={() => setTheme("dark")}
            icon={Moon}
            label="Escuro"
            preview={
              <div className="flex h-full w-full flex-col gap-1 bg-[#111318] p-2">
                <div className="h-2 w-12 rounded bg-white/10" />
                <div className="flex gap-1 pt-1">
                  <div className="h-10 w-8 rounded bg-white/5" />
                  <div className="flex-1 space-y-1">
                    <div className="h-2 w-full rounded bg-white/10" />
                    <div className="h-2 w-3/4 rounded bg-white/10" />
                    <div className="h-2 w-1/2 rounded bg-white/10" />
                  </div>
                </div>
              </div>
            }
          />
          <ThemeCard
            value="system"
            current={theme}
            onClick={() => setTheme("system")}
            icon={Monitor}
            label="Sistema"
            preview={
              <div className="flex h-full w-full overflow-hidden">
                <div className="flex flex-1 flex-col gap-1 bg-white p-2">
                  <div className="h-2 w-8 rounded bg-gray-200" />
                  <div className="h-2 w-5 rounded bg-gray-100" />
                </div>
                <div className="flex flex-1 flex-col gap-1 bg-[#111318] p-2">
                  <div className="h-2 w-8 rounded bg-white/10" />
                  <div className="h-2 w-5 rounded bg-white/5" />
                </div>
              </div>
            }
          />
        </div>
      </Section>

      {/* ── Notificações ── */}
      <Section
        icon={Bell}
        title="Notificações"
        description="Controle quais notificações você recebe"
      >
        <div className="divide-y divide-border">
          <NotifToggle
            label="Atualizações de chamados"
            description="Receba notificações quando o status de um chamado mudar"
            checked={notif.ticketUpdates}
            onChange={(v) => setNotif((s) => ({ ...s, ticketUpdates: v }))}
          />
          <NotifToggle
            label="Resumo semanal"
            description="Receba um resumo semanal das suas prestações de contas"
            checked={notif.weeklyDigest}
            onChange={(v) => setNotif((s) => ({ ...s, weeklyDigest: v }))}
          />
          <NotifToggle
            label="Alertas do sistema"
            description="Avisos importantes sobre manutenção ou interrupções"
            checked={notif.systemAlerts}
            onChange={(v) => setNotif((s) => ({ ...s, systemAlerts: v }))}
          />
        </div>
      </Section>
    </div>
  )
}
