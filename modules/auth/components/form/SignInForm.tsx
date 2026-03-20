"use client"

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Loader2,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { usePasswordToggle } from "../../hook/ui/use-password-toggle"
import { useLoginForm } from "../../hook/form/use-login-form"
import { useLogin } from "../../hook/mutations/use-login"

export default function SignInForm() {
  const { mutateAsync, isPending, error } = useLogin();

  const password = usePasswordToggle();

   const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useLoginForm();

  const rememberMe = watch("rememberMe");
  
  const apiError = error instanceof Error ? error.message : null

  const staggerDelay = 0.06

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

          <span className="text-3.75 font-semibold tracking-[-0.01em] text-foreground">
            Domani
          </span>
        </div>

        <h1 className="text-[28px] leading-[1.15] font-bold tracking-[-0.03em] text-foreground">
          Bem-vindo de volta
        </h1>

        <p className="text-3.75 mt-2.5 leading-relaxed text-muted-foreground">
          Acesse o sistema de reconciliação e accountability
        </p>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: staggerDelay,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          <div className="space-y-1.5">
            <Label className="text-[13px] font-medium text-foreground/75">
              Email
            </Label>

            <div className="group relative">
              <Mail className="absolute top-1/2 left-3.5 size-3.75 -translate-y-1/2 text-muted-foreground/50 transition-colors duration-200 group-focus-within:text-[#2563EB]/70" />

              <Input
                {...register("email")}
                type="email"
                placeholder="nome@empresa.com"
                autoComplete="email"
                className="h-11 rounded-[10px] border-[#E2E8F0] bg-white pl-10 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-[#CBD5E1] focus-visible:border-[#2563EB] focus-visible:ring-[3px] focus-visible:ring-[#2563EB]/10"
              />
            </div>

            {errors.email && (
              <p className="text-[12px] text-red-500">{errors.email.message}</p>
            )}
          </div>
        </motion.div>

        {/* Password */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: staggerDelay * 2,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-[13px] font-medium text-foreground/75">
                Senha
              </Label>

              <a
                href="/auth/forgot-password"
                className="text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8]"
              >
                Esqueci minha senha
              </a>
            </div>

            <div className="group relative">
              <Lock className="absolute top-1/2 left-3.5 size-3.75 -translate-y-1/2 text-muted-foreground/50 transition-colors duration-200 group-focus-within:text-[#2563EB]/70" />

              <Input
                {...register("password")}
                type={password.type}
                placeholder="Mínimo 8 caracteres"
                autoComplete="current-password"
                className="h-11 rounded-[10px] border-[#E2E8F0] bg-white pr-11 pl-10 text-[14px] hover:border-[#CBD5E1] focus-visible:border-[#2563EB] focus-visible:ring-[3px] focus-visible:ring-[#2563EB]/10"
              />

              <button
                type="button"
                onClick={password.toggle}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground/40 hover:text-muted-foreground/70"
              >
                {password.visible ? (
                  <EyeOff className="size-3.75" />
                ) : (
                  <Eye className="size-3.75" />
                )}
              </button>
            </div>

            {errors.password && (
              <p className="text-[12px] text-red-500">
                {errors.password.message}
              </p>
            )}
          </div>
        </motion.div>

        {/* Remember */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: staggerDelay * 3,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
          className="flex items-center gap-2.5"
        >
          <Checkbox
            checked={rememberMe}
            onCheckedChange={(v) => setValue("rememberMe", !!v)}
          />

          <Label
            className="cursor-pointer text-[13px] text-muted-foreground"
            onClick={() => setValue("rememberMe", !rememberMe)}
          >
            Manter conectado
          </Label>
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
          transition={{
            duration: 0.35,
            delay: staggerDelay * 4,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          <Button
            type="submit"
            disabled={isPending}
            className="h-11 w-full rounded-[10px] bg-[#2563EB] text-[14px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                Entrando...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Entrar
                <ArrowRight className="size-4" />
              </span>
            )}
          </Button>
        </motion.div>
      </form>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="mt-8 border-t border-[#E2E8F0]/70 pt-6"
      >
        <p className="text-center text-[13px] text-muted-foreground">
          Ainda não tem acesso?{" "}
          <a
            href="/auth/sign-up"
            className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
          >
            Solicitar acesso
          </a>
        </p>
      </motion.div>
    </div>
  )


  function onSubmit(data: any) {
      mutateAsync(data);
  }
}
