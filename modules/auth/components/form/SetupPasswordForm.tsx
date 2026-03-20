"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { motion, AnimatePresence } from "framer-motion"
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSetupPassword } from "../../hook/mutations/use-setup-password"
import { usePasswordToggle } from "../../hook/ui/use-password-toggle"

// ─── Schema ───────────────────────────────────────────────────────────────────

const schema = z
  .object({
    newPassword: z
      .string()
      .min(8, "A senha deve ter no mínimo 8 caracteres")
      .regex(/[A-Z]/, "Deve conter ao menos uma letra maiúscula")
      .regex(/[0-9]/, "Deve conter ao menos um número"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  })

type FormData = z.infer<typeof schema>

// ─── Password strength indicator ─────────────────────────────────────────────

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ caracteres", ok: password.length >= 8 },
    { label: "Letra maiúscula", ok: /[A-Z]/.test(password) },
    { label: "Número", ok: /[0-9]/.test(password) },
  ]

  const score = checks.filter((c) => c.ok).length

  const barColor =
    score === 0
      ? "bg-muted"
      : score === 1
        ? "bg-red-400"
        : score === 2
          ? "bg-amber-400"
          : "bg-green-500"

  const label =
    score === 0
      ? ""
      : score === 1
        ? "Fraca"
        : score === 2
          ? "Média"
          : "Forte"

  return (
    <div className="space-y-2">
      {/* Barra de força */}
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i < score ? barColor : "bg-muted"
            }`}
          />
        ))}
      </div>

      {/* Checklist */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {checks.map((c) => (
          <span
            key={c.label}
            className={`flex items-center gap-1 text-[11px] transition-colors duration-200 ${
              c.ok ? "text-green-600" : "text-muted-foreground"
            }`}
          >
            <CheckCircle2 className={`h-3 w-3 ${c.ok ? "opacity-100" : "opacity-30"}`} />
            {c.label}
          </span>
        ))}
        {label && (
          <span
            className={`ml-auto text-[11px] font-medium ${
              score === 3
                ? "text-green-600"
                : score === 2
                  ? "text-amber-500"
                  : "text-red-500"
            }`}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── SetupPasswordForm ────────────────────────────────────────────────────────

export default function SetupPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""

  const { mutateAsync, isPending, error } = useSetupPassword()
  const password = usePasswordToggle()
  const confirm = usePasswordToggle()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "onChange",
  })

  const newPassword = watch("newPassword") ?? ""
  const apiError = error instanceof Error ? error.message : null

  const staggerDelay = 0.06

  // Token ausente na URL
  if (!token) {
    return (
      <div className="w-full max-w-100 text-center space-y-4">
        <div className="flex h-12 w-12 mx-auto items-center justify-center rounded-full bg-red-100">
          <AlertCircle className="h-6 w-6 text-red-500" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Link inválido</h1>
        <p className="text-sm text-muted-foreground">
          Este link de configuração é inválido ou está incompleto.
          <br />
          Verifique o email ou solicite um novo acesso.
        </p>
        <a
          href="/auth/sign-in"
          className="inline-block text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
        >
          Voltar para o login
        </a>
      </div>
    )
  }

  async function onSubmit(data: FormData) {
    await mutateAsync({ token, newPassword: data.newPassword })
  }

  return (
    <div className="w-full max-w-100">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="mb-8"
      >
        <div className="mb-7 flex items-center gap-2.5">
          <div className="flex h-9.5 w-9.5 items-center justify-center rounded-[10px] bg-[#2563EB] shadow-[0_2px_8px_rgba(37,99,235,0.35)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="text-3.75 font-semibold tracking-[-0.01em] text-foreground">
            Domani
          </span>
        </div>

        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
          <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
        </div>

        <h1 className="text-[28px] leading-[1.15] font-bold tracking-[-0.03em] text-foreground">
          Defina sua senha
        </h1>
        <p className="text-3.75 mt-2.5 leading-relaxed text-muted-foreground">
          Crie uma senha segura para ativar seu acesso ao sistema
        </p>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Nova senha */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: staggerDelay, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="space-y-1.5"
        >
          <Label className="text-[13px] font-medium text-foreground/75">
            Nova senha
          </Label>

          <div className="group relative">
            <Lock className="absolute top-1/2 left-3.5 size-3.75 -translate-y-1/2 text-muted-foreground/50 transition-colors duration-200 group-focus-within:text-[#2563EB]/70" />
            <Input
              {...register("newPassword")}
              type={password.type}
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
              className="h-11 rounded-[10px] border-[#E2E8F0] bg-white pr-11 pl-10 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#CBD5E1] focus-visible:border-[#2563EB] focus-visible:ring-[3px] focus-visible:ring-[#2563EB]/10"
            />
            <button
              type="button"
              onClick={password.toggle}
              className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground/40 hover:text-muted-foreground/70"
            >
              {password.visible ? <EyeOff className="size-3.75" /> : <Eye className="size-3.75" />}
            </button>
          </div>

          {/* Indicador de força */}
          {newPassword.length > 0 && <PasswordStrength password={newPassword} />}

          {errors.newPassword && (
            <p className="text-[12px] text-red-500">{errors.newPassword.message}</p>
          )}
        </motion.div>

        {/* Confirmar senha */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: staggerDelay * 2, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="space-y-1.5"
        >
          <Label className="text-[13px] font-medium text-foreground/75">
            Confirmar senha
          </Label>

          <div className="group relative">
            <Lock className="absolute top-1/2 left-3.5 size-3.75 -translate-y-1/2 text-muted-foreground/50 transition-colors duration-200 group-focus-within:text-[#2563EB]/70" />
            <Input
              {...register("confirmPassword")}
              type={confirm.type}
              placeholder="Repita a senha"
              autoComplete="new-password"
              className="h-11 rounded-[10px] border-[#E2E8F0] bg-white pr-11 pl-10 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#CBD5E1] focus-visible:border-[#2563EB] focus-visible:ring-[3px] focus-visible:ring-[#2563EB]/10"
            />
            <button
              type="button"
              onClick={confirm.toggle}
              className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground/40 hover:text-muted-foreground/70"
            >
              {confirm.visible ? <EyeOff className="size-3.75" /> : <Eye className="size-3.75" />}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="text-[12px] text-red-500">{errors.confirmPassword.message}</p>
          )}
        </motion.div>

        {/* API error */}
        <AnimatePresence>
          {apiError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="flex items-center gap-2.5 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3"
            >
              <AlertCircle className="size-4 shrink-0 text-red-500" />
              <p className="text-[13px] font-medium text-red-600">{apiError}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: staggerDelay * 3, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <Button
            type="submit"
            disabled={isPending}
            className="h-11 w-full rounded-[10px] bg-[#2563EB] text-[14px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                Ativando acesso...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Ativar acesso
                <ArrowRight className="size-4" />
              </span>
            )}
          </Button>
        </motion.div>
      </form>

      {/* Footer link */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="mt-8 border-t border-[#E2E8F0]/70 pt-6"
      >
        <p className="text-center text-[13px] text-muted-foreground">
          Já possui acesso?{" "}
          <a href="/auth/sign-in" className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]">
            Fazer login
          </a>
        </p>
      </motion.div>
    </div>
  )
}
