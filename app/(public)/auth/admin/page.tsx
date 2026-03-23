"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useTotpStatusQuery,
  useTotpSetupMutation,
  useTotpConfirmMutation,
  useTotpVerifyMutation,
} from "@/modules/auth/hook/mutations/use-admin-otp"
import { useLogout } from "@/modules/auth/hook/mutations/use-logout"
import { ShieldCheck, ShieldAlert, Loader2, Copy, Check, LogOut, Smartphone, KeyRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import Image from "next/image"

// ─── Step: TOTP not set up → show setup flow ─────────────────────────────────

function SetupFlow() {
  const [step, setStep] = useState<"intro" | "qr" | "confirm">("intro")
  const [code, setCode] = useState("")
  const [copied, setCopied] = useState(false)

  const setupMutation   = useTotpSetupMutation()
  const confirmMutation = useTotpConfirmMutation()

  function handleStartSetup() {
    setupMutation.mutate(undefined, {
      onSuccess: () => setStep("qr"),
    })
  }

  function handleCopySecret() {
    if (!setupMutation.data?.secret) return
    navigator.clipboard.writeText(setupMutation.data.secret)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success("Chave copiada!")
  }

  function handleConfirm() {
    if (code.length !== 6) return
    confirmMutation.mutate(code)
  }

  if (step === "intro") {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <Smartphone className="size-7 text-amber-600" />
          </div>
          <h2 className="text-xl font-semibold">Configure o autenticador</h2>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Para acessar o painel administrativo, você precisa configurar um
            autenticador de dois fatores (Google Authenticator, Authy, etc.).
          </p>
        </div>

        <div className="rounded-lg border bg-muted/30 p-4 space-y-3 text-sm">
          {[
            { step: 1, text: "Instale um app autenticador no seu celular" },
            { step: 2, text: 'Clique em "Iniciar configuração" abaixo' },
            { step: 3, text: "Escaneie o QR code com o app" },
            { step: 4, text: "Digite o código de 6 dígitos para confirmar" },
          ].map((s) => (
            <div key={s.step} className="flex items-start gap-3">
              <span className="size-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                {s.step}
              </span>
              <span className="text-muted-foreground leading-6">{s.text}</span>
            </div>
          ))}
        </div>

        <Button
          className="w-full gap-2"
          onClick={handleStartSetup}
          disabled={setupMutation.isPending}
        >
          {setupMutation.isPending
            ? <><Loader2 className="size-4 animate-spin" /> Gerando QR code...</>
            : <><Smartphone className="size-4" /> Iniciar configuração</>}
        </Button>
      </div>
    )
  }

  if (step === "qr" && setupMutation.data) {
    const { qrCodeUri, secret } = setupMutation.data
    return (
      <div className="space-y-5">
        <div className="text-center space-y-1">
          <h2 className="text-xl font-semibold">Escaneie o QR code</h2>
          <p className="text-sm text-muted-foreground">
            Abra seu app autenticador e escaneie o código abaixo.
          </p>
        </div>

        {/* QR Code */}
        <div className="flex justify-center">
          <div className="rounded-xl border-2 border-border p-3 bg-white shadow-sm">
            <Image
              src={qrCodeUri}
              alt="QR Code TOTP"
              width={180}
              height={180}
              unoptimized
              className="rounded"
            />
          </div>
        </div>

        {/* Manual key */}
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground text-center">
            Não consegue escanear? Use a chave manual:
          </p>
          <div className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2">
            <code className="flex-1 text-xs font-mono break-all text-center">{secret}</code>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 shrink-0"
              onClick={handleCopySecret}
            >
              {copied ? <Check className="size-3.5 text-green-500" /> : <Copy className="size-3.5" />}
            </Button>
          </div>
        </div>

        <Button className="w-full" onClick={() => setStep("confirm")}>
          Já escaneei — digitar código
        </Button>
      </div>
    )
  }

  if (step === "confirm") {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-xl font-semibold">Confirme o setup</h2>
          <p className="text-sm text-muted-foreground">
            Digite o código de 6 dígitos do seu autenticador para confirmar.
          </p>
        </div>

        <div className="flex justify-center">
          <InputOTP
            maxLength={6}
            value={code}
            onChange={setCode}
            onComplete={handleConfirm}
          >
            <InputOTPGroup>
              {Array.from({ length: 6 }).map((_, i) => (
                <InputOTPSlot key={i} index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          className="w-full gap-2"
          onClick={handleConfirm}
          disabled={code.length !== 6 || confirmMutation.isPending}
        >
          {confirmMutation.isPending
            ? <><Loader2 className="size-4 animate-spin" /> Verificando...</>
            : <><ShieldCheck className="size-4" /> Confirmar e acessar</>}
        </Button>

        <Button
          variant="ghost"
          className="w-full text-xs text-muted-foreground"
          onClick={() => setStep("qr")}
        >
          Voltar ao QR code
        </Button>
      </div>
    )
  }

  return null
}

// ─── Step: TOTP already set up → show verify flow ────────────────────────────

function VerifyFlow() {
  const [code, setCode] = useState("")
  const verifyMutation = useTotpVerifyMutation()

  function handleVerify() {
    if (code.length !== 6) return
    verifyMutation.mutate(code)
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
          <KeyRound className="size-7 text-primary" />
        </div>
        <h2 className="text-xl font-semibold">Verificação de identidade</h2>
        <p className="text-sm text-muted-foreground">
          Digite o código de 6 dígitos do seu autenticador para acessar o painel administrativo.
        </p>
      </div>

      <div className="flex justify-center">
        <InputOTP
          maxLength={6}
          value={code}
          onChange={setCode}
          onComplete={handleVerify}
          autoFocus
        >
          <InputOTPGroup>
            {Array.from({ length: 6 }).map((_, i) => (
              <InputOTPSlot key={i} index={i} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>

      {verifyMutation.isError && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
          <ShieldAlert className="size-4 shrink-0" />
          Código inválido ou expirado. Verifique o app e tente novamente.
        </div>
      )}

      <Button
        className="w-full gap-2"
        size="lg"
        onClick={handleVerify}
        disabled={code.length !== 6 || verifyMutation.isPending}
      >
        {verifyMutation.isPending
          ? <><Loader2 className="size-4 animate-spin" /> Verificando...</>
          : <><ShieldCheck className="size-4" /> Acessar painel</>}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        O código é renovado a cada <strong>30 segundos</strong> no seu app autenticador.
      </p>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminAuthPage() {
  const { data: status, isLoading, isError } = useTotpStatusQuery()
  const logout = useLogout()

  // If not admin (403 from status endpoint) → logout and redirect
  useEffect(() => {
    if (isError) {
      toast.error("Acesso negado. Você não tem permissão de administrador.")
      logout.mutate()
    }
  }, [isError])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/30 p-4">
      <div className="w-full max-w-md space-y-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="relative">
              <div className="size-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
                <ShieldCheck className="size-9 text-primary-foreground" />
              </div>
              <div className="absolute -bottom-1 -right-1 size-5 rounded-full bg-amber-500 border-2 border-background flex items-center justify-center">
                <span className="text-[9px] font-bold text-white">2FA</span>
              </div>
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold">Acesso Administrativo</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Área restrita — autenticação de dois fatores obrigatória
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border bg-card shadow-sm p-6">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <ShieldAlert className="size-10 text-destructive" />
              <p className="text-sm text-muted-foreground">
                Verificando permissões...
              </p>
            </div>
          ) : status?.enabled ? (
            <VerifyFlow />
          ) : (
            <SetupFlow />
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-foreground"
            onClick={() => logout.mutate()}
          >
            <LogOut className="size-4" />
            Sair da conta
          </Button>
        </div>

      </div>
    </div>
  )
}
