"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  Mail,
  User,
} from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { RequestAccessFormData } from "@/modules/auth/schemas/request-access-schema"
import { useRequestAccessForm } from "@/modules/auth/hook/form/use-request-access-form"
import { useRequestAccess } from "@/modules/auth/hook/mutations/use-request-access"
import { useAccessRequestStore } from "@/modules/auth/store/ui.store"

export default function SignUpPage() {
  const [apiError, setApiError] = useState<string | null>(null)

  const isSuccess = useAccessRequestStore((s) => s.success);

  const requestAccess = useRequestAccess();  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useRequestAccessForm()

  async function onSubmit(data: RequestAccessFormData) {
    setApiError(null)
    
    try {
      await requestAccess.mutateAsync(data);
    } catch {
      setApiError("Não foi possível enviar a solicitação. Tente novamente.")
    } 
  }

  const staggerDelay = 0.05
  const ease = [0.25, 0.46, 0.45, 0.94] as const

  /* ─── Success State ─── */
  if (isSuccess) {
    return (
      <div className="w-full max-w-[440px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50">
            <CheckCircle2 className="size-8 text-emerald-500" />
          </div>
          <h1 className="text-[24px] leading-[1.2] font-bold tracking-[-0.03em] text-foreground">
            Solicitação enviada
          </h1>
          <p className="mx-auto mt-3 max-w-[360px] text-[14px] leading-relaxed text-muted-foreground">
            Sua solicitação de acesso foi registrada com sucesso. Um
            administrador irá analisar e você receberá uma notificação por
            email.
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#2563EB]/10 bg-[#F0F4FF] px-4 py-2.5">
            <Mail className="size-[14px] text-[#2563EB]/70" />
            <span className="text-[13px] font-medium text-[#2563EB]">
              {watch("email")}
            </span>
          </div>
          <div className="mt-8">
            <a
              href="/auth/sign-in"
              className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#2563EB] transition-colors duration-150 hover:text-[#1D4ED8]"
            >
              <ArrowLeft className="size-[14px]" />
              Voltar para o login
            </a>
          </div>
        </motion.div>
      </div>
    )
  }

  /* ─── Form State ─── */
  return (
    <div className="w-full max-w-[440px]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease }}
        className="mb-7"
      >
        <div className="mb-7 flex items-center gap-2.5">
          <div className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-[#2563EB] shadow-[0_2px_8px_rgba(37,99,235,0.35)]">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2L2 7L12 12L22 7L12 2Z"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 17L12 22L22 17"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 12L12 17L22 12"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Domani
          </span>
        </div>
        <h1 className="text-[26px] leading-[1.15] font-bold tracking-[-0.03em] text-foreground">
          Solicitar acesso
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
          Preencha os dados abaixo para solicitar acesso ao sistema de
          reconciliação
        </p>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: staggerDelay, ease }}
        >
          <Label className="mb-1.5 text-[13px] font-medium text-foreground/75">
            Nome completo
          </Label>
          <div className="group relative">
            <User className="absolute top-1/2 left-3.5 size-[15px] -translate-y-1/2 text-muted-foreground/50 transition-colors duration-200 group-focus-within:text-[#2563EB]/70" />
            <Input
              {...register("username")}
              placeholder="Seu nome completo"
              autoComplete="name"
              className="h-[44px] rounded-[10px] border-[#E2E8F0] bg-white pl-10 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-[#CBD5E1] focus-visible:border-[#2563EB] focus-visible:ring-[3px] focus-visible:ring-[#2563EB]/10"
            />
          </div>
          {errors.username && (
            <p className="text-[12px] text-red-500">
              {errors.username.message}
            </p>
          )}
        </motion.div>

        {/* Email */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: staggerDelay * 2, ease }}
        >
          <Label className="mb-1.5 text-[13px] font-medium text-foreground/75">
            Email corporativo
          </Label>
          <div className="group relative">
            <Mail className="absolute top-1/2 left-3.5 size-[15px] -translate-y-1/2 text-muted-foreground/50 transition-colors duration-200 group-focus-within:text-[#2563EB]/70" />
            <Input
              {...register("email")}
              type="email"
              placeholder="nome@empresa.com"
              autoComplete="email"
              className="h-[44px] rounded-[10px] border-[#E2E8F0] bg-white pl-10 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-[#CBD5E1] focus-visible:border-[#2563EB] focus-visible:ring-[3px] focus-visible:ring-[#2563EB]/10"
            />
          </div>
          {errors.email && (
            <p className="text-[12px] text-red-500">{errors.email.message}</p>
          )}
        </motion.div>

        {/* Department + Role — side by side */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: staggerDelay * 3, ease }}
          className="flex flex-col"
        >
          {/* Role */}
          <Label className="mb-1.5 text-[13px] font-medium text-foreground/75">
            Cargo
          </Label>
          <div className="group relative">
            <Briefcase className="absolute top-1/2 left-3.5 size-[15px] -translate-y-1/2 text-muted-foreground/50 transition-colors duration-200 group-focus-within:text-[#2563EB]/70" />
            <Input
              {...register("role")}
              placeholder="Seu cargo"
              className="h-[44px] rounded-[10px] border-[#E2E8F0] bg-white pl-10 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-[#CBD5E1] focus-visible:border-[#2563EB] focus-visible:ring-[3px] focus-visible:ring-[#2563EB]/10"
            />
          </div>
          {errors.role && (
            <p className="text-[12px] text-red-500">{errors.role.message}</p>
          )}
        </motion.div>

        {/* Justification */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: staggerDelay * 4, ease }}
        >
          <Label className="mb-1.5 text-[13px] font-medium text-foreground/75">
            Justificativa
          </Label>
          <div className="group relative">
            <FileText className="absolute top-3.5 left-3.5 size-[15px] text-muted-foreground/50 transition-colors duration-200 group-focus-within:text-[#2563EB]/70" />
            <Textarea
              {...register("justification")}
              placeholder="Descreva o motivo pelo qual você precisa de acesso ao sistema..."
              rows={3}
              className="min-h-[88px] resize-none rounded-[10px] border-[#E2E8F0] bg-white pl-10 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-[#CBD5E1] focus-visible:border-[#2563EB] focus-visible:ring-[3px] focus-visible:ring-[#2563EB]/10"
            />
          </div>
          {errors.justification && (
            <p className="text-[12px] text-red-500">
              {errors.justification.message}
            </p>
          )}
        </motion.div>

        {/* API Error */}
        <AnimatePresence>
          {apiError && (
            <motion.div
              initial={{ opacity: 0, y: -6, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto", marginTop: 16 }}
              exit={{ opacity: 0, y: -6, height: 0, marginTop: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-2.5 rounded-[10px] border border-red-200/60 bg-red-50 px-4 py-3">
                <AlertCircle className="size-4 shrink-0 text-red-500" />
                <p className="text-[13px] font-medium text-red-600">
                  {apiError}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: staggerDelay * 5, ease }}
          className="pt-1"
        >
          <Button
            type="submit"
            disabled={requestAccess.isPending}
            className="h-[44px] w-full rounded-[10px] bg-[#2563EB] text-[14px] font-semibold text-white shadow-[0_1px_3px_rgba(37,99,235,0.4),0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-200 hover:bg-[#1D4ED8] hover:shadow-[0_4px_14px_rgba(37,99,235,0.3),0_1px_3px_rgba(0,0,0,0.08)] active:scale-[0.99] active:bg-[#1E40AF] active:shadow-[0_1px_2px_rgba(37,99,235,0.3)]"
          >
            {requestAccess.isPending ? (
              <span className="flex items-center gap-2">
                <Spinner className="size-[16px]" />
                <span>Enviando...</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span>Enviar solicitação</span>
                <ArrowRight className="size-[16px]" />
              </span>
            )}
          </Button>
        </motion.div>
      </form>

      {/* Back to login */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="mt-7 border-t border-[#E2E8F0]/70 pt-5"
      >
        <p className="text-center text-[13px] text-muted-foreground">
          Já tem uma conta?{" "}
          <a
            href="/"
            className="font-semibold text-[#2563EB] transition-colors duration-150 hover:text-[#1D4ED8]"
          >
            Fazer login
          </a>
        </p>
      </motion.div>
    </div>
  )
}
