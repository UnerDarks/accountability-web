"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useAutoOrganize, OrganizeStrategy } from "../../../hooks/mutations/use-auto-organize"
import {
  Calendar,
  CheckCircle2,
  FileText,
  FolderOpen,
  Loader2,
  LayoutGrid,
  Sparkles,
  WandSparkles,
  Building,
} from "lucide-react"

// ── Strategy definitions ───────────────────────────────────────────────────

interface StrategyOption {
  id: OrganizeStrategy
  icon: React.ReactNode
  label: string
  description: string
  preview: string[]
  badge?: string
}

const STRATEGIES: StrategyOption[] = [
  {
    id: "BY_TYPE",
    icon: <LayoutGrid size={18} />,
    label: "Por tipo de documento",
    description: "Cria pastas padrão para cada tipo e move os arquivos automaticamente.",
    preview: ["📁 Notas Fiscais", "📁 Comprovantes", "📁 Extratos Bancários"],
    badge: "Recomendado",
  },
  {
    id: "BY_DATE",
    icon: <Calendar size={18} />,
    label: "Por período",
    description: "Agrupa os documentos por mês e ano de upload em pastas cronológicas.",
    preview: ["📁 Jan 2024", "📁 Fev 2024", "📁 Mar 2024", "…"],
  },
  {
    id: "BY_SUPPLIER",
    icon: <Building size={18} />,
    label: "Por fornecedor",
    description: "Agrupa os documentos pelo emissor identificado (via OCR ou dados do arquivo).",
    preview: ["📁 Uber", "📁 iFood", "📁 Amazon", "📁 Fornecedor não identificado"],
  },
]

// ── Result screen ─────────────────────────────────────────────────────────

interface ResultProps {
  foldersCreated: number
  documentsMoved: number
  onClose: () => void
}

function ResultScreen({ foldersCreated, documentsMoved, onClose }: ResultProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
        <CheckCircle2 size={28} className="text-green-600" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">Organização concluída!</p>
        <p className="text-xs text-muted-foreground">
          {foldersCreated > 0
            ? `${foldersCreated} pasta${foldersCreated > 1 ? "s" : ""} criada${foldersCreated > 1 ? "s" : ""}`
            : "Pastas já existiam"
          }
          {documentsMoved > 0
            ? ` · ${documentsMoved} documento${documentsMoved > 1 ? "s" : ""} realocado${documentsMoved > 1 ? "s" : ""}`
            : " · todos os documentos já estavam organizados"
          }
        </p>
      </div>
      <Button size="sm" onClick={onClose} className="mt-2">
        Fechar
      </Button>
    </div>
  )
}

// ── Main dialog ───────────────────────────────────────────────────────────

interface AutoOrganizeDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  accountabilityId: string
}

export function AutoOrganizeDialog({ open, onOpenChange, accountabilityId }: AutoOrganizeDialogProps) {
  const [selected, setSelected] = useState<OrganizeStrategy>("BY_TYPE")
  const [result,   setResult]   = useState<{ foldersCreated: number; documentsMoved: number } | null>(null)

  const organize = useAutoOrganize(accountabilityId)

  function handleOrganize() {
    organize.mutate(selected, {
      onSuccess: (data) => {
        setResult({ foldersCreated: data.foldersCreated, documentsMoved: data.documentsMoved })
      },
    })
  }

  function handleClose(v: boolean) {
    if (!v) {
      // Reset state when closing so it's fresh next open
      setTimeout(() => {
        setResult(null)
        organize.reset()
      }, 200)
    }
    onOpenChange(v)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-md gap-0 overflow-hidden rounded-2xl p-0">

        {/* ── Header ── */}
        <DialogHeader className="flex flex-row items-center gap-3 border-b border-border px-5 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100">
            <WandSparkles size={16} className="text-violet-600" />
          </div>
          <div>
            <DialogTitle className="text-sm font-semibold leading-none">
              Organização automática
            </DialogTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Reorganiza pastas e documentos de acordo com a estratégia escolhida
            </p>
          </div>
        </DialogHeader>

        {/* ── Body ── */}
        {organize.isSuccess && result ? (
          <ResultScreen
            foldersCreated={result.foldersCreated}
            documentsMoved={result.documentsMoved}
            onClose={() => handleClose(false)}
          />
        ) : (
          <>
            <div className="space-y-3 px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Escolha a estratégia
              </p>

              {STRATEGIES.map((strategy) => (
                <button
                  key={strategy.id}
                  onClick={() => setSelected(strategy.id)}
                  className={cn(
                    "w-full rounded-xl border p-4 text-left transition-all",
                    selected === strategy.id
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-border bg-muted/20 hover:border-border/80 hover:bg-muted/40",
                  )}
                >
                  <div className="flex items-start gap-3">
                    {/* Radio indicator */}
                    <div className={cn(
                      "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                      selected === strategy.id
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/40",
                    )}>
                      {selected === strategy.id && (
                        <div className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-foreground">{strategy.label}</span>
                        {strategy.badge && (
                          <Badge variant="outline" className="text-[10px] border-violet-200 bg-violet-50 text-violet-700 gap-0.5">
                            <Sparkles size={8} /> {strategy.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {strategy.description}
                      </p>

                      {/* Preview */}
                      {selected === strategy.id && (
                        <div className="mt-3 rounded-lg border border-border bg-background p-3">
                          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                            <FolderOpen size={10} /> Resultado esperado
                          </p>
                          <div className="space-y-1">
                            {strategy.preview.map((item, i) => (
                              <p key={i} className="text-[11px] font-mono text-foreground/80">{item}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}

              {/* Info note */}
              <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs text-blue-700">
                <FileText size={13} className="mt-0.5 shrink-0" />
                <p>
                  Documentos já na pasta correta não serão movidos.
                  A operação não exclui pastas existentes nem apaga arquivos.
                </p>
              </div>

              {organize.isError && (
                <p className="text-xs text-red-600 text-center">
                  Erro ao organizar. Tente novamente.
                </p>
              )}
            </div>

            {/* ── Footer ── */}
            <DialogFooter className="gap-2 border-t border-border bg-muted/20 px-5 py-4">
              <Button
                variant="outline"
                size="sm"
                disabled={organize.isPending}
                onClick={() => handleClose(false)}
              >
                Cancelar
              </Button>
              <Button
                size="sm"
                className="gap-1.5"
                disabled={organize.isPending}
                onClick={handleOrganize}
              >
                {organize.isPending
                  ? <><Loader2 size={13} className="animate-spin" /> Organizando…</>
                  : <><WandSparkles size={13} /> Organizar agora</>
                }
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
