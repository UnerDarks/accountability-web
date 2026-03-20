"use client"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AnimatePresence, motion } from "framer-motion"
import { DocumentSettingsModel, OrganizeBy } from "../../../hooks/use-document-settings"
import { Divider, Section, SectionTitle, SwitchRow } from "./settings-ui"

interface Props {
  values: DocumentSettingsModel
  setField: <K extends keyof DocumentSettingsModel>(key: K, value: DocumentSettingsModel[K]) => void
}

const ORGANIZE_BY_OPTIONS: { value: OrganizeBy; label: string }[] = [
  { value: "date", label: "Data" },
  { value: "category", label: "Categoria" },
]

export function DocumentsTab({ values, setField }: Props) {
  return (
    <div className="space-y-6">
      <Section>
        <SectionTitle>Obrigatoriedade</SectionTitle>

        <SwitchRow
          label="Documento obrigatório"
          description="Exige que cada despesa tenha um documento anexado"
          checked={values.requireDocument}
          onCheckedChange={(v) => setField("requireDocument", v)}
        />

        <Divider />

        <SwitchRow
          label="Permitir envio sem nota"
          description="Permite finalizar a prestação mesmo sem documentos anexados"
          checked={values.allowSendWithoutReceipt}
          onCheckedChange={(v) => setField("allowSendWithoutReceipt", v)}
          disabled={values.requireDocument}
          disabledReason='Desativado pois "Documento obrigatório" está ativo'
        />
      </Section>

      <Section>
        <SectionTitle>Organização</SectionTitle>

        <SwitchRow
          label="Organização automática"
          description="Organiza automaticamente os documentos ao serem anexados"
          checked={values.autoOrganize}
          onCheckedChange={(v) => setField("autoOrganize", v)}
        />

        <AnimatePresence initial={false}>
          {values.autoOrganize && (
            <motion.div
              key="organize-by"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="pt-1">
                <Divider />
                <div className="flex items-center justify-between gap-6 pt-4">
                  <div className="flex-1 space-y-0.5">
                    <Label className="text-sm font-medium">Organizar por</Label>
                    <p className="text-xs text-muted-foreground">
                      Critério usado para ordenar os documentos automaticamente
                    </p>
                  </div>
                  <Select
                    value={values.organizeBy}
                    onValueChange={(v) => setField("organizeBy", v as OrganizeBy)}
                  >
                    <SelectTrigger className="w-36 shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ORGANIZE_BY_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Section>
    </div>
  )
}
