"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AlertTriangle, Ban, FileX, Hash, Calendar, ClipboardList, Copy } from "lucide-react"
import { cn } from "@/lib/utils"
import { ValidationMode, ValidationSettingsModel } from "../../../hooks/use-validation-settings"
import { Divider, Section, SectionTitle, SwitchRow } from "./settings-ui"
import { Label } from "@/components/ui/label"

interface Props {
  values: ValidationSettingsModel
  setField: <K extends keyof ValidationSettingsModel>(
    key: K,
    value: ValidationSettingsModel[K]
  ) => void
}

// ─── ValidationBanner ───────────────────────────────────────────────────────

function ValidationBanner({ mode }: { mode: ValidationMode }) {
  const isBlock = mode === "block"

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        isBlock
          ? "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
          : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
      )}
    >
      {isBlock ? (
        <Ban className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <span>
        {isBlock
          ? "As regras ativas vão bloquear o envio da prestação quando violadas."
          : "As regras ativas exibirão avisos, mas não impedirão o envio."}
      </span>
    </div>
  )
}

// ─── ValidationsTab ─────────────────────────────────────────────────────────

export function ValidationsTab({ values, setField }: Props) {
  const warnOnly = values.mode === "warn"

  return (
    <div className="space-y-6">
      {/* Modo */}
      <Section>
        <SectionTitle>Modo de validação</SectionTitle>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Comportamento das regras</Label>
          <Select
            value={values.mode}
            onValueChange={(v) => setField("mode", v as ValidationMode)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="block">
                <span className="flex items-center gap-2">
                  <Ban className="h-3.5 w-3.5 text-destructive" />
                  Bloquear envio
                </span>
              </SelectItem>
              <SelectItem value="warn">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                  Apenas avisar
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Define se o sistema impede o envio ou apenas exibe avisos ao violar uma regra
          </p>
        </div>

        <ValidationBanner mode={values.mode} />
      </Section>

      {/* Documentos */}
      <Section>
        <SectionTitle>Documentos</SectionTitle>

        <SwitchRow
          icon={<FileX className="h-4 w-4" />}
          label="Bloquear envio sem documentos"
          description="Impede o envio do relatório se não houver documentos anexados"
          checked={values.blockWithoutDocuments}
          onCheckedChange={(v) => setField("blockWithoutDocuments", v)}
          warnOnly={warnOnly}
        />

        <Divider />

        <SwitchRow
          icon={<ClipboardList className="h-4 w-4" />}
          label="Exigir documento por despesa"
          description="Cada despesa deve possuir ao menos um documento vinculado"
          checked={values.requireDocumentPerExpense}
          onCheckedChange={(v) => setField("requireDocumentPerExpense", v)}
          warnOnly={warnOnly}
        />

        <Divider />

        <SwitchRow
          icon={<Copy className="h-4 w-4" />}
          label="Bloquear documentos duplicados"
          description="Evita que a mesma nota fiscal seja utilizada em mais de uma despesa"
          checked={values.blockDuplicateDocuments}
          onCheckedChange={(v) => setField("blockDuplicateDocuments", v)}
          warnOnly={warnOnly}
        />
      </Section>

      {/* Valores */}
      <Section>
        <SectionTitle>Valores</SectionTitle>

        <SwitchRow
          icon={<Hash className="h-4 w-4" />}
          label="Não permitir valor zero"
          description="Impede o cadastro de despesas com valor igual a R$ 0,00"
          checked={values.disallowZeroValue}
          onCheckedChange={(v) => setField("disallowZeroValue", v)}
          warnOnly={warnOnly}
        />
      </Section>

      {/* Datas e Campos */}
      <Section>
        <SectionTitle>Datas e preenchimento</SectionTitle>

        <SwitchRow
          icon={<Calendar className="h-4 w-4" />}
          label="Validar datas"
          description="Impede datas inválidas ou fora do período da prestação"
          checked={values.validateDates}
          onCheckedChange={(v) => setField("validateDates", v)}
          warnOnly={warnOnly}
        />

        <Divider />

        <SwitchRow
          icon={<ClipboardList className="h-4 w-4" />}
          label="Exigir preenchimento completo"
          description="Garante que todos os campos obrigatórios estejam preenchidos antes do envio"
          checked={values.requireAllFields}
          onCheckedChange={(v) => setField("requireAllFields", v)}
          warnOnly={warnOnly}
        />
      </Section>
    </div>
  )
}
