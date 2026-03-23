"use client"

import { useState } from "react"
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  FileText, FileCheck, FileSpreadsheet, BarChart3,
  Search, Wand2, ArrowRight, CheckCircle2, Code2, Layers,
} from "lucide-react"

const STEPS = [
  {
    icon: Layers,
    title: "Templates prontos",
    description: "O sistema já vem com 4 templates de documentos formais: Borderô, Termo de Aprovação, Declaração e Relatório Financeiro. Prontos para usar com qualquer prestação de contas.",
    visual: (
      <div className="grid grid-cols-2 gap-2">
        {[
          { icon: FileSpreadsheet, label: "Borderô",           color: "text-blue-500" },
          { icon: FileCheck,       label: "Termo de Aprovação", color: "text-green-500" },
          { icon: FileText,        label: "Declaração",         color: "text-purple-500" },
          { icon: BarChart3,       label: "Rel. Financeiro",    color: "text-orange-500" },
        ].map((t) => (
          <div key={t.label} className="flex items-center gap-2 rounded-lg border bg-card p-2.5">
            <t.icon className={cn("size-4 shrink-0", t.color)} />
            <span className="text-xs font-medium">{t.label}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: Search,
    title: "Busca inteligente",
    description: "Com dezenas ou centenas de prestações, encontrar a certa é fácil. Use a busca por código, título ou responsável — e filtre por status com um clique.",
    visual: (
      <div className="rounded-lg border bg-card p-3 space-y-2">
        <div className="flex items-center gap-2 rounded-md border bg-muted/50 px-2.5 py-1.5">
          <Search className="size-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">PC-2024 ou "Janeiro"...</span>
        </div>
        <div className="flex gap-1 flex-wrap">
          {["Todos", "Aprovados", "Em análise", "Enviados"].map((f, i) => (
            <span key={f} className={cn(
              "text-[10px] px-2 py-0.5 rounded-full border font-medium",
              i === 0 ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-border"
            )}>{f}</span>
          ))}
        </div>
        <div className="space-y-1">
          {["PC-2024-0032 · Janeiro", "PC-2024-0045 · Fevereiro", "PC-2024-0058 · Março"].map((item, i) => (
            <div key={item} className={cn(
              "flex items-center gap-2 px-2 py-1.5 rounded text-xs",
              i === 0 ? "bg-primary/10 font-medium" : "text-muted-foreground"
            )}>
              <div className={cn("size-3 rounded-full border-2", i === 0 ? "border-primary bg-primary" : "border-muted-foreground/30")} />
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    icon: Code2,
    title: "Placeholders dinâmicos",
    description: "Ao criar um template customizado, use placeholders para inserir dados da prestação automaticamente. O sistema substitui tudo na hora de gerar o documento.",
    visual: (
      <div className="rounded-lg border bg-card p-3 space-y-2 font-mono text-xs">
        <div className="text-muted-foreground text-[11px] mb-1">Template HTML</div>
        <div className="space-y-1">
          {[
            { ph: "{{accountability.code}}",   ex: "PC-2024-0032" },
            { ph: "{{accountability.username}}", ex: "João Silva" },
            { ph: "{{accountability.totalAmount}}", ex: "R$ 12.500,00" },
            { ph: "{{current.date}}",          ex: "23/03/2026" },
            { ph: "{{field.approverName}}",    ex: "Campo preenchido pelo usuário" },
          ].map(({ ph, ex }) => (
            <div key={ph} className="flex items-start gap-2">
              <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 font-mono text-blue-600 border-blue-200 bg-blue-50 shrink-0">
                {ph}
              </Badge>
              <ArrowRight className="size-3 text-muted-foreground shrink-0 mt-0.5" />
              <span className="text-[10px] text-muted-foreground">{ex}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    icon: Wand2,
    title: "Crie seu template",
    description: "No assistente de criação você define: nome, badge colorido, conteúdo HTML com placeholders e campos extras que o usuário preencherá na hora de gerar (ex: nome do aprovador, cargo, etc).",
    visual: (
      <div className="rounded-lg border bg-card p-3 space-y-3">
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className="flex items-center gap-1">
              <div className={cn(
                "size-5 rounded-full flex items-center justify-center text-[10px] font-bold",
                step <= 2 ? "bg-primary text-primary-foreground" : "border border-muted-foreground/30 text-muted-foreground"
              )}>
                {step <= 2 ? <CheckCircle2 className="size-3" /> : step}
              </div>
              {step < 4 && <div className="h-px w-4 bg-border" />}
            </div>
          ))}
        </div>
        <div className="space-y-1.5">
          {["Nome e descrição do template", "Conteúdo HTML com placeholders", "Campos extras do usuário", "Prévia do documento"].map((label, i) => (
            <div key={label} className="flex items-center gap-2 text-xs">
              <CheckCircle2 className={cn("size-3.5 shrink-0", i < 2 ? "text-primary" : "text-muted-foreground/30")} />
              <span className={i < 2 ? "font-medium" : "text-muted-foreground"}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
]

interface Props {
  open: boolean
  onClose: () => void
  onCreateTemplate?: () => void
}

export function OnboardingModal({ open, onClose, onCreateTemplate }: Props) {
  const [step, setStep] = useState(0)
  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-lg bg-primary/10">
              <current.icon className="size-5 text-primary" />
            </div>
            <Badge variant="outline" className="text-xs">
              {step + 1} / {STEPS.length}
            </Badge>
          </div>
          <DialogTitle className="text-lg">{current.title}</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {current.description}
        </p>

        <div className="my-2">{current.visual}</div>

        {/* Step dots */}
        <div className="flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={cn(
                "rounded-full transition-all",
                i === step
                  ? "w-4 h-1.5 bg-primary"
                  : "w-1.5 h-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
            />
          ))}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="ghost" size="sm" onClick={onClose} className="sm:mr-auto">
            Pular tutorial
          </Button>
          {!isLast ? (
            <Button onClick={() => setStep((s) => s + 1)}>
              Próximo <ArrowRight className="size-4 ml-1" />
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Entendido
              </Button>
              <Button onClick={() => { onClose(); onCreateTemplate?.() }}>
                <Wand2 className="size-4 mr-1.5" />
                Criar template
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
