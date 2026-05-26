"use client"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import { UserAutocomplete, UserRecord } from "@/components/ui/user-autocomplete"
import { Section, SectionTitle, Field } from "./settings-ui"

interface Props {
  values: AccountabilityModel
  setField: <K extends keyof AccountabilityModel>(
    key: K,
    value: AccountabilityModel[K]
  ) => void
}

const TYPES = [
  { value: "travel", label: "Viagem" },
  { value: "purchase", label: "Compras" },
  { value: "services", label: "Serviços" },
  { value: "other", label: "Outros" },
]

const PRIORITIES = [
  { value: "low", label: "Baixa" },
  { value: "medium", label: "Média" },
  { value: "high", label: "Alta" },
  { value: "urgent", label: "Urgente" },
]

// Mock – substituir por query real quando a API estiver disponível
const MOCK_USERS: UserRecord[] = [
  { id: "1", name: "Guilherme Soares", email: "guilherme.soares@empresa.com" },
  { id: "2", name: "Ana Lima", email: "ana.lima@empresa.com" },
  { id: "3", name: "Carlos Mendes", email: "carlos.mendes@empresa.com" },
  { id: "4", name: "Fernanda Costa", email: "fernanda.costa@empresa.com" },
  { id: "5", name: "Rafael Oliveira", email: "rafael.oliveira@empresa.com" },
]

function toDateInput(ts: number) {
  return new Date(ts).toISOString().split("T")[0]
}

function fromDateInput(val: string) {
  return new Date(val).getTime()
}

export function GeneralTab({ values, setField }: Props) {
  const selectedPriority = PRIORITIES.find((p) => p.value === values.priority)
  const selectedType = TYPES.find((t) => t.value === values.type)
  return (
    <div className="space-y-6">
      {/* IDENTIFICAÇÃO */}
      <Section>
        <SectionTitle>Identificação</SectionTitle>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Código" description="Gerado automaticamente">
            <Input
              value={values.code}
              readOnly
              className="border-dashed bg-muted/50 text-muted-foreground"
            />
          </Field>

          <Field label="Título" description="Nome principal da prestação">
            <Input
              value={values.title}
              autoFocus
              onChange={(e) => setField("title", e.target.value)}
              placeholder="Ex: Viagem para cliente XPTO"
              className="transition-all focus-visible:ring-2 focus-visible:ring-primary/50"
            />
          </Field>
        </div>

        <Field
          label="Descrição"
          description="Detalhes adicionais para contextualizar"
        >
          <Textarea
            value={values.description}
            onChange={(e) => setField("description", e.target.value)}
            placeholder="Descreva o objetivo desta prestação..."
            className="resize-none transition-all focus-visible:ring-2 focus-visible:ring-primary/50"
            rows={3}
          />
        </Field>
      </Section>

      {/* DETALHES */}
      <Section>
        <SectionTitle>Detalhes</SectionTitle>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* TIPO */}
          <Field label="Tipo" description="Categoria da prestação">
            <Select
              value={values.type ?? ""}
              onValueChange={(v) => setField("type", v || "")}
            >
              <SelectTrigger className="w-full transition-all focus:ring-2 focus:ring-primary/50">
                <SelectValue placeholder="Selecione o tipo">
                  {selectedType?.label}
                </SelectValue>
              </SelectTrigger>

              <SelectContent>
                {TYPES.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    Nenhum tipo disponível
                  </div>
                ) : (
                  TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </Field>

          {/* PRIORIDADE */}
          <Field label="Prioridade" description="Define urgência">
            <Select
              value={values.priority ?? ""}
              onValueChange={(v) => setField("priority", v || "")}
            >
              <SelectTrigger className="w-full transition-all focus:ring-2 focus:ring-primary/50">
                <SelectValue placeholder="Selecione a prioridade">
                  {selectedPriority?.label}
                </SelectValue>
              </SelectTrigger>

              <SelectContent>
                {PRIORITIES.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    Nenhuma prioridade disponível
                  </div>
                ) : (
                  PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field
          label="Responsável"
          description="Pessoa responsável pela prestação"
        >
          <UserAutocomplete
            value={values.responsibleName ?? ""}
            onChange={(v) => setField("responsibleName", v as string)}
            users={MOCK_USERS}
            onSearch={(q) => {
              // TODO: buscar usuários na API com query debounced
              console.log("buscar responsável:", q)
            }}
          />
        </Field>
      </Section>

      {/* PERÍODO */}
      <Section>
        <SectionTitle>Período</SectionTitle>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Data de início">
            <Input
              type="date"
              value={toDateInput(values.startDate)}
              onChange={(e) =>
                setField("startDate", fromDateInput(e.target.value))
              }
              className="transition-all focus-visible:ring-2 focus-visible:ring-primary/50"
            />
          </Field>

          <Field label="Data de encerramento">
            <Input
              type="date"
              value={toDateInput(values.endDate)}
              min={toDateInput(values.startDate)}
              onChange={(e) =>
                setField("endDate", fromDateInput(e.target.value))
              }
              className="transition-all focus-visible:ring-2 focus-visible:ring-primary/50"
            />
          </Field>
        </div>
      </Section>
    </div>
  )
}
