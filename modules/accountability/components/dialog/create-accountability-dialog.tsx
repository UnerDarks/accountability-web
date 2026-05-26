"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "framer-motion"
import {
  AlertCircle,
  CalendarDays,
  FileText,
  Flag,
  FolderKanban,
  Layers,
  Loader2,
  Plus,
  Upload,
  X,
  FileSpreadsheet,
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  createAccountabilitySchema,
  CreateAccountabilityFormData,
} from "../../schemas/create-accountability-schema"
import { useCreateAccountability } from "../../hooks/mutations/use-create-accountability"
import { PRIORITY_OPTIONS } from "../../constant/priority-options"
import { TYPE_OPTIONS } from "../../constant/type-options"
import { useActiveProjectsQuery } from "@/modules/projects/hooks/use-projects"
import { useUsersNamesQuery } from "@/modules/auth/hook/queries/use-users-names"
import { UserAutocomplete } from "@/components/ui/user-autocomplete"

// ─── Field wrapper ────────────────────────────────────────────────────────────

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[13px] font-medium text-foreground/75">
        {label}
      </Label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-1.5 text-[12px] text-red-500"
          >
            <AlertCircle className="size-3 shrink-0" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Dialog ───────────────────────────────────────────────────────────────────

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateAccountabilityDialog({ open, onOpenChange }: Props) {
  const { mutateAsync, isPending, error } = useCreateAccountability()
  const { data: activeProjects = [] } = useActiveProjectsQuery()
  const { data: userNames = [] } = useUsersNamesQuery()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateAccountabilityFormData & { reportFile: File }>({
    resolver: zodResolver(createAccountabilitySchema),
    defaultValues: {
      priority: "MEDIUM",
      type: "MONTHLY",
    },
  })

  const reportFile = watch("reportFile" as any) as File | undefined
  const apiError = error instanceof Error ? error.message : null

  async function onSubmit(
    data: CreateAccountabilityFormData & { reportFile: File }
  ) {
    await mutateAsync(data)
    reset()
    onOpenChange(false)
  }

  function handleClose() {
    if (isPending) return
    reset()
    onOpenChange(false)
  }

  const selectedProject = activeProjects.find(
    (p) => p.id === watch("projectId")
  )

  const selectedType = TYPE_OPTIONS.find((o) => o.value === watch("type"))
  const selectedPriority = PRIORITY_OPTIONS.find(
    (o) => o.value === watch("priority")
  )

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent showCloseButton={false} className="max-w-lg gap-0 overflow-hidden p-0">
        {/* Header */}
        <DialogHeader className="border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50">
                <FileText className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <DialogTitle className="text-[15px] font-semibold">
                  Nova Prestação de Contas
                </DialogTitle>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  Preencha os dados para criar o registro
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground"
              onClick={handleClose}
              disabled={isPending}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-5 px-6 py-5">
            {/* Título */}
            <Field label="Título *" error={errors.title?.message}>
              <div className="group relative">
                <FileText className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground/50 transition-colors group-focus-within:text-blue-500/70" />
                <Input
                  {...register("title")}
                  placeholder="Ex: Relatório Mensal de Janeiro 2026"
                  className="h-10 rounded-[8px] border-border pl-9 text-[13px] focus-visible:border-blue-500 focus-visible:ring-[3px] focus-visible:ring-blue-500/10"
                />
              </div>
            </Field>

            {/* Descrição */}
            <Field label="Descrição" error={errors.description?.message}>
              <Textarea
                {...register("description")}
                placeholder="Descreva o objetivo desta prestação de contas..."
                rows={2}
                className="resize-none rounded-[8px] border-border text-[13px] focus-visible:border-blue-500 focus-visible:ring-[3px] focus-visible:ring-blue-500/10"
              />
            </Field>

            {/* Tipo + Prioridade */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Tipo *" error={errors.type?.message}>
                <div className="group relative">
                  <Layers className="pointer-events-none absolute top-1/2 left-3 z-10 size-3.5 -translate-y-1/2 text-muted-foreground/50 transition-colors group-focus-within:text-blue-500/70" />
                  <Select
                    value={watch("type")}
                    onValueChange={(v) =>
                      v !== null && setValue("type", v, { shouldValidate: true })
                    }
                  >
                    <SelectTrigger className="h-10 w-full rounded-[8px] border-border pl-9 text-[13px] focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/10">
                      <SelectValue>
                        {selectedType?.label ?? "Selecionar..."}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {TYPE_OPTIONS.map((o) => (
                        <SelectItem
                          key={o.value}
                          value={o.value}
                          className="text-[13px]"
                        >
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </Field>

              <Field label="Prioridade *" error={errors.priority?.message}>
                <div className="group relative">
                  <Flag className="pointer-events-none absolute top-1/2 left-3 z-10 size-3.5 -translate-y-1/2 text-muted-foreground/50 transition-colors" />
                  <Select
                    value={watch("priority")}
                    onValueChange={(v) => {
                      v !== null && setValue("priority", v)
                    }}
                  >
                    <SelectTrigger className="h-10 w-full rounded-[8px] border-border pl-9 text-[13px] focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/10">
                      <SelectValue>
                        {selectedPriority?.label ?? "Selecionar..."}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((o) => (
                        <SelectItem
                          key={o.value}
                          value={o.value}
                          className="text-[13px]"
                        >
                          <span className={o.color}>{o.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </Field>
            </div>

            {/* Período */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Data de Início *" error={errors.startDate?.message}>
                <div className="group relative">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground/50 transition-colors group-focus-within:text-blue-500/70" />
                  <Input
                    {...register("startDate")}
                    type="date"
                    className="h-10 rounded-[8px] border-border pl-9 text-[13px] focus-visible:border-blue-500 focus-visible:ring-[3px] focus-visible:ring-blue-500/10"
                  />
                </div>
              </Field>

              <Field label="Data de Fim *" error={errors.endDate?.message}>
                <div className="group relative">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground/50 transition-colors group-focus-within:text-blue-500/70" />
                  <Input
                    {...register("endDate")}
                    type="date"
                    className="h-10 rounded-[8px] border-border pl-9 text-[13px] focus-visible:border-blue-500 focus-visible:ring-[3px] focus-visible:ring-blue-500/10"
                  />
                </div>
              </Field>
            </div>

            {/* Projeto + Responsável */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Projeto" error={(errors as any).projectId?.message}>
                <div className="group relative">
                  <FolderKanban className="pointer-events-none absolute top-1/2 left-3 z-10 size-3.5 -translate-y-1/2 text-muted-foreground/50" />
                  <Select
                    value={watch("projectId" as any) ?? "none"}
                    onValueChange={(v) =>
                      setValue(
                        "projectId" as any,
                        v === "none" ? undefined : v,
                        { shouldValidate: true }
                      )
                    }
                  >
                    <SelectTrigger className="h-10 w-full rounded-[8px] border-border pl-9 text-[13px] focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/10">
                      <SelectValue>
                        {selectedProject?.name ?? "Nenhum projeto"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none" className="text-[13px]">
                        Nenhum projeto
                      </SelectItem>
                      {activeProjects.map((p) => (
                        <SelectItem
                          key={p.id}
                          value={p.id}
                          className="text-[13px]"
                        >
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </Field>

              <Field
                label="Responsável"
                error={(errors as any).responsibleName?.message}
              >
                <UserAutocomplete
                  value={watch("responsibleName") ?? ""}
                  onChange={(name) =>
                    setValue("responsibleName", name || undefined, {
                      shouldValidate: true,
                    })
                  }
                  users={userNames.map((u) => ({ id: u.id, name: u.username }))}
                  placeholder="Buscar responsável..."
                />
              </Field>
            </div>

            {/* Relatório Excel — obrigatório */}
            <Field
              label="Relatório *"
              error={(errors as any).reportFile?.message}
            >
              <label
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-[8px] border-2 border-dashed px-4 py-5 transition-colors ${
                  reportFile
                    ? "border-blue-400 bg-blue-50/50"
                    : "border-border hover:border-blue-300 hover:bg-muted/40"
                }`}
              >
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv,.pdf"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file)
                      setValue("reportFile" as any, file, {
                        shouldValidate: true,
                      })
                  }}
                />

                {reportFile ? (
                  <div className="flex items-center gap-2.5">
                    <FileSpreadsheet className="size-5 shrink-0 text-blue-600" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-blue-700">
                        {reportFile.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {(reportFile.size / 1024).toFixed(1)} KB — clique para
                        trocar
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload className="size-5 text-muted-foreground/60" />
                    <div className="text-center">
                      <p className="text-[13px] font-medium text-foreground/70">
                        Clique para selecionar o relatório
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        .xlsx, .xls, .csv ou .pdf
                      </p>
                    </div>
                  </>
                )}
              </label>
            </Field>

            {/* API error */}
            <AnimatePresence>
              {apiError && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2.5 rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5"
                >
                  <AlertCircle className="size-4 shrink-0 text-red-500" />
                  <p className="text-[13px] font-medium text-red-600">
                    {apiError}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t bg-muted/30 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={isPending}
              className="h-9 px-4 text-[13px]"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="h-9 bg-blue-600 px-4 text-[13px] hover:bg-blue-700"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="size-3.5 animate-spin" />
                  Criando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Plus className="size-3.5" />
                  Criar Prestação
                </span>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
