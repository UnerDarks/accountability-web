"use client"

import { useState, useEffect } from "react"
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CustomField, CustomTemplate } from "../hooks/use-custom-templates"
import { PLACEHOLDERS, renderTemplate, wrapInPrintPage } from "../utils/template-renderer"
import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import {
  Plus, Trash2, ArrowRight, CheckCircle2, Eye, Code2,
  Wand2, Copy, ChevronDown, ChevronUp,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

// ─── Badge color options ──────────────────────────────────────────────────────

const BADGE_COLORS: { label: string; className: string }[] = [
  { label: "Azul",    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  { label: "Verde",   className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  { label: "Roxo",    className: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  { label: "Laranja", className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  { label: "Rosa",    className: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400" },
  { label: "Cinza",   className: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400" },
]

const SAMPLE_ACC: AccountabilityModel = {
  id: "sample",
  userId: "u1",
  username: "João Silva",
  code: "PC-2024-0032",
  title: "Prestação Janeiro 2024",
  description: "Despesas administrativas do mês de janeiro",
  type: "MONTHLY",
  priority: "MEDIUM",
  status: "APPROVED",
  totalAmount: 12500.0,
  documentCount: 8,
  startDate: new Date("2024-01-01").getTime(),
  endDate: new Date("2024-01-31").getTime(),
  createdAt: Date.now(),
  updatedAt: Date.now(),
}

const DEFAULT_CONTENT = `<div style="font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto;">
  <h1 style="font-size: 20px; text-align: center; text-transform: uppercase; letter-spacing: 2px; border-bottom: 2px solid #111; padding-bottom: 12px; margin-bottom: 24px;">
    Meu Documento
  </h1>

  <p style="margin-bottom: 12px; line-height: 1.8;">
    Referente à prestação de contas <strong>{{accountability.code}}</strong>
    — <strong>{{accountability.title}}</strong>, de responsabilidade de
    <strong>{{accountability.username}}</strong>.
  </p>

  <p style="margin-bottom: 12px; line-height: 1.8;">
    Período: <strong>{{accountability.startDate}}</strong> a
    <strong>{{accountability.endDate}}</strong>.
    Valor total: <strong>{{accountability.totalAmount}}</strong>.
  </p>

  <div style="margin-top: 60px; display: grid; grid-template-columns: 1fr 1fr; gap: 80px; text-align: center;">
    <div>
      <div style="border-top: 1px solid #333; padding-top: 8px;">
        <strong>{{accountability.username}}</strong><br/>
        <span style="font-size: 11px; color: #666;">Responsável</span>
      </div>
    </div>
    <div>
      <div style="border-top: 1px solid #333; padding-top: 8px;">
        <strong>{{field.approverName}}</strong><br/>
        <span style="font-size: 11px; color: #666;">{{field.approverRole}}</span>
      </div>
    </div>
  </div>

  <p style="font-size: 10px; color: #aaa; margin-top: 24px; text-align: right;">
    Gerado em {{current.date}} · Sistema de Prestação de Contas
  </p>
</div>`

// ─── Step indicator ───────────────────────────────────────────────────────────

const STEP_LABELS = ["Informações", "Conteúdo", "Campos extras", "Prévia"]

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1">
      {STEP_LABELS.map((label, i) => (
        <div key={label} className="flex items-center gap-1 flex-1">
          <div className="flex items-center gap-1.5">
            <div className={cn(
              "size-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors shrink-0",
              i < current  && "bg-primary text-primary-foreground",
              i === current && "bg-primary text-primary-foreground ring-2 ring-primary/30",
              i > current  && "border border-muted-foreground/30 text-muted-foreground",
            )}>
              {i < current ? <CheckCircle2 className="size-3" /> : i + 1}
            </div>
            <span className={cn(
              "text-xs hidden sm:block",
              i === current ? "font-medium text-foreground" : "text-muted-foreground"
            )}>
              {label}
            </span>
          </div>
          {i < STEP_LABELS.length - 1 && (
            <div className={cn("flex-1 h-px mx-1", i < current ? "bg-primary" : "bg-border")} />
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Wizard ───────────────────────────────────────────────────────────────────

interface Props {
  open: boolean
  onClose: () => void
  onSave: (tpl: Omit<CustomTemplate, "id" | "createdAt">) => void
  /** Pass an existing template to enter edit mode */
  initialData?: CustomTemplate | null
}

export function TemplateCreatorWizard({ open, onClose, onSave, initialData }: Props) {
  const isEditMode = !!initialData

  const [step, setStep] = useState(0)

  const [title,       setTitle]      = useState("")
  const [description, setDesc]       = useState("")
  const [badge,       setBadge]      = useState("Personalizado")
  const [badgeColor,  setBadgeColor] = useState(BADGE_COLORS[0].className)
  const [content,     setContent]    = useState(DEFAULT_CONTENT)
  const [showPlaceholders, setShowPlaceholders] = useState(false)
  const [extraFields, setExtraFields] = useState<CustomField[]>([
    { key: "approverName", label: "Nome do Aprovador", placeholder: "Ex: João Silva",  required: false },
    { key: "approverRole", label: "Cargo do Aprovador", placeholder: "Ex: Diretor",    required: false },
  ])
  const [previewExtra, setPreviewExtra] = useState<Record<string, string>>({})

  // Re-initialize when dialog opens with new initialData
  useEffect(() => {
    if (open) {
      setStep(0)
      if (initialData) {
        setTitle(initialData.title)
        setDesc(initialData.description ?? "")
        setBadge(initialData.badge)
        setBadgeColor(initialData.badgeColor ?? BADGE_COLORS[0].className)
        setContent(initialData.content)
        setExtraFields(initialData.extraFields ?? [])
      } else {
        setTitle(""); setDesc(""); setBadge("Personalizado")
        setBadgeColor(BADGE_COLORS[0].className); setContent(DEFAULT_CONTENT)
        setExtraFields([
          { key: "approverName", label: "Nome do Aprovador", placeholder: "Ex: João Silva", required: false },
          { key: "approverRole", label: "Cargo do Aprovador", placeholder: "Ex: Diretor",   required: false },
        ])
      }
      setPreviewExtra({})
      setShowPlaceholders(false)
    }
  }, [open, initialData])

  function addField() {
    setExtraFields((f) => [
      ...f,
      { key: `campo${f.length + 1}`, label: "", placeholder: "", required: false },
    ])
  }

  function removeField(i: number) {
    setExtraFields((f) => f.filter((_, idx) => idx !== i))
  }

  function updateField(i: number, patch: Partial<CustomField>) {
    setExtraFields((f) => f.map((field, idx) => idx === i ? { ...field, ...patch } : field))
  }

  function copyPlaceholder(ph: string) {
    navigator.clipboard.writeText(ph).catch(() => {})
    toast.success("Copiado!", { duration: 1500 })
  }

  function handleSave() {
    if (!title.trim()) return
    onSave({ title, description, badge, badgeColor, content, extraFields })
    onClose()
  }

  const previewHtml = wrapInPrintPage(
    renderTemplate(content, SAMPLE_ACC, previewExtra),
    title || "Prévia"
  )

  function openPreview() {
    const w = window.open("", "_blank", "width=900,height=700")
    if (!w) return
    w.document.write(previewHtml)
    w.document.close()
  }

  const canNext = [
    title.trim().length > 0,
    content.trim().length > 0,
    true,
    true,
  ][step]

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[640px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="size-5 text-primary" />
            {isEditMode ? "Editar template" : "Criar template personalizado"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Modifique o template e salve as alterações."
              : "Defina um documento customizado para gerar a partir de qualquer prestação."}
          </DialogDescription>
        </DialogHeader>

        <div className="px-1">
          <StepBar current={step} />
        </div>
        <Separator />

        <ScrollArea className="flex-1 pr-2">
          {/* ── Step 0: Info ── */}
          {step === 0 && (
            <div className="space-y-4 py-1">
              <div className="space-y-1.5">
                <Label>Nome do template <span className="text-destructive">*</span></Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Contrato de Prestação de Serviços"
                  maxLength={80}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Descrição <span className="text-muted-foreground text-xs">(opcional)</span></Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Para que serve este documento?"
                  rows={2}
                  maxLength={160}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Badge</Label>
                <Input
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Ex: Contrato, RH, Jurídico..."
                  maxLength={20}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Cor do badge</Label>
                <div className="flex gap-2 flex-wrap">
                  {BADGE_COLORS.map((c) => (
                    <button
                      key={c.className}
                      onClick={() => setBadgeColor(c.className)}
                      className={cn(
                        "relative",
                        badgeColor === c.className && "ring-2 ring-offset-1 ring-primary rounded-full"
                      )}
                    >
                      <Badge className={cn("cursor-pointer border-0 text-xs", c.className)}>
                        {c.label}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>
              {title && (
                <div className="rounded-lg border bg-muted/30 p-3 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    <Wand2 className="size-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-xs text-muted-foreground">{description || "Sem descrição"}</p>
                  </div>
                  <Badge className={cn("ml-auto border-0 text-xs shrink-0", badgeColor)}>{badge}</Badge>
                </div>
              )}
            </div>
          )}

          {/* ── Step 1: Content ── */}
          {step === 1 && (
            <div className="space-y-3 py-1">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1.5">
                  <Code2 className="size-3.5" /> Conteúdo HTML
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={() => setShowPlaceholders((v) => !v)}
                >
                  {showPlaceholders ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
                  Placeholders
                </Button>
              </div>

              {showPlaceholders && (
                <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Clique para copiar</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PLACEHOLDERS.map((ph) => (
                      <button
                        key={ph.key}
                        onClick={() => copyPlaceholder(ph.key)}
                        title={`Exemplo: ${ph.example}`}
                        className="flex items-center gap-1 group"
                      >
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono text-blue-600 border-blue-200 bg-blue-50 hover:bg-blue-100 cursor-pointer gap-1 transition-colors"
                        >
                          <Copy className="size-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          {ph.key}
                        </Badge>
                      </button>
                    ))}
                    {extraFields.map((f) => f.key && (
                      <button
                        key={f.key}
                        onClick={() => copyPlaceholder(`{{field.${f.key}}}`)}
                        className="flex items-center gap-1 group"
                        title="Campo customizado"
                      >
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono text-orange-600 border-orange-200 bg-orange-50 hover:bg-orange-100 cursor-pointer gap-1 transition-colors"
                        >
                          <Copy className="size-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          {`{{field.${f.key}}}`}
                        </Badge>
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    <span className="text-orange-600 font-mono">{"{{field.xxx}}"}</span> = campos que o usuário preenche ao gerar.
                    Defina-os no passo 3.
                  </p>
                </div>
              )}

              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={16}
                className="font-mono text-xs resize-none"
                placeholder="Cole seu HTML aqui com {{placeholders}}..."
              />
              <p className="text-xs text-muted-foreground">
                Use HTML padrão com CSS inline. O documento será aberto em nova aba para impressão.
              </p>
            </div>
          )}

          {/* ── Step 2: Extra fields ── */}
          {step === 2 && (
            <div className="space-y-4 py-1">
              <p className="text-sm text-muted-foreground">
                Defina campos que o usuário preencherá na hora de gerar o documento.
                Use <span className="font-mono text-orange-600 text-xs">{"{{field.chave}}"}</span> no HTML para referenciá-los.
              </p>
              <div className="space-y-2">
                {extraFields.map((field, i) => (
                  <div key={i} className="rounded-lg border p-3 space-y-2 bg-muted/20">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">Campo {i + 1}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-6 text-destructive hover:text-destructive"
                        onClick={() => removeField(i)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Chave (para o HTML)</Label>
                        <Input
                          className="h-7 text-xs font-mono"
                          placeholder="ex: approverName"
                          value={field.key}
                          onChange={(e) => updateField(i, { key: e.target.value.replace(/\s/g, "") })}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Label (para o usuário)</Label>
                        <Input
                          className="h-7 text-xs"
                          placeholder="ex: Nome do Aprovador"
                          value={field.label}
                          onChange={(e) => updateField(i, { label: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Placeholder</Label>
                      <Input
                        className="h-7 text-xs"
                        placeholder="ex: Ex: João Silva"
                        value={field.placeholder ?? ""}
                        onChange={(e) => updateField(i, { placeholder: e.target.value })}
                      />
                    </div>
                    {field.key && (
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Code2 className="size-3" />
                        Use <span className="font-mono text-orange-600 ml-0.5">{`{{field.${field.key}}}`}</span> no HTML
                      </div>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={addField}>
                  <Plus className="size-3.5" /> Adicionar campo
                </Button>
              </div>
            </div>
          )}

          {/* ── Step 3: Preview ── */}
          {step === 3 && (
            <div className="space-y-4 py-1">
              <p className="text-sm text-muted-foreground">
                Preencha os campos extras com valores de exemplo para visualizar o documento final.
              </p>
              {extraFields.length > 0 && (
                <div className="space-y-2">
                  {extraFields.map((field) => (
                    <div key={field.key} className="space-y-1">
                      <Label className="text-xs">{field.label || field.key}</Label>
                      <Input
                        className="h-8 text-xs"
                        placeholder={field.placeholder}
                        value={previewExtra[field.key] ?? ""}
                        onChange={(e) => setPreviewExtra((p) => ({ ...p, [field.key]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
              )}

              <Button variant="outline" className="w-full gap-2" onClick={openPreview}>
                <Eye className="size-4" /> Abrir prévia em nova aba
              </Button>

              <div className="rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">Dados de exemplo usados:</p>
                <p>• Código: <span className="font-mono">PC-2024-0032</span></p>
                <p>• Responsável: <span className="font-mono">João Silva</span></p>
                <p>• Valor: <span className="font-mono">R$ 12.500,00</span></p>
                <p>• Período: <span className="font-mono">01/01/2024 → 31/01/2024</span></p>
              </div>
            </div>
          )}
        </ScrollArea>

        <Separator />
        <DialogFooter className="gap-2">
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
              Voltar
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          {step < 3 ? (
            <Button disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
              Próximo <ArrowRight className="size-4 ml-1" />
            </Button>
          ) : (
            <Button disabled={!title.trim()} onClick={handleSave}>
              <CheckCircle2 className="size-4 mr-1.5" />
              {isEditMode ? "Salvar alterações" : "Salvar template"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
