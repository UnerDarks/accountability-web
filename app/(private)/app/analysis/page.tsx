"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StatusCard } from "@/components/cards/status-card"
import { AnalysisTable } from "@/modules/analysis/components/table/analysis-table"
import { useAccountabilitiesQuery } from "@/modules/accountability/hooks/queries/use-accountabilities-query"
import { useDebounce } from "@/hooks/use-debounce"
import type { AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import {
  Check,
  CheckCircle,
  Clock,
  Download,
  Eye,
  PenLine,
  Search,
} from "lucide-react"
import { useState } from "react"

// ── Status options ────────────────────────────────────────────────────────────

type StatusOption = { label: string; value: AccountabilityStatus | "all" }

const statusOptions: StatusOption[] = [
  { label: "Todos",               value: "all" },
  { label: "Aguardando Triagem",  value: "SUBMITTED" },
  { label: "Em Análise",          value: "UNDER_REVIEW" },
  { label: "Pronto p/ Aprovação", value: "READY_FOR_APPROVAL" },
  { label: "Ajuste Solicitado",   value: "ADJUSTMENT_REQUESTED" },
  { label: "Aprovado",            value: "APPROVED" },
  { label: "Rejeitado",           value: "REJECTED" },
]

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AnalysisPage() {
  const [selectedStatus, setSelectedStatus] = useState<AccountabilityStatus | "all">("all")
  const [searchInput, setSearchInput] = useState("")

  const search = useDebounce(searchInput, 300)
  const { data: accountabilities = [], isLoading, isError } = useAccountabilitiesQuery()

  // ── Contadores dos cards ──────────────────────────────────────────────────
  const underReview  = accountabilities.filter((a) => a.status === "UNDER_REVIEW").length
  const waiting      = accountabilities.filter((a) => a.status === "SUBMITTED").length
  const approved     = accountabilities.filter((a) => a.status === "APPROVED").length
  const needsAction  = accountabilities.filter((a) =>
    a.status === "ADJUSTMENT_REQUESTED" || a.status === "REJECTED"
  ).length

  const selectedLabel = statusOptions.find((s) => s.value === selectedStatus)?.label

  return (
    <div className="space-y-6">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Módulo de Análises</h1>
          <p className="text-sm text-muted-foreground">
            Revise, valide e aprove prestações de contas enviadas pelos colaboradores.
          </p>
        </div>

        <Button variant="outline" size="sm" className="gap-2">
          <Download className="size-4" />
          Exportar
        </Button>
      </div>

      {/* ── Cards de status ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatusCard
          title="Em Análise"
          value={underReview}
          description="Prestações em revisão ativa"
          icon={Eye}
          color="bg-purple-500/10 text-purple-600 group-hover:bg-purple-500/20"
        />
        <StatusCard
          title="Aguardando Triagem"
          value={waiting}
          description="Enviadas, ainda não iniciadas"
          icon={Clock}
          color="bg-blue-500/10 text-blue-600 group-hover:bg-blue-500/20"
        />
        <StatusCard
          title="Aprovadas"
          value={approved}
          description="Validadas e concluídas"
          icon={Check}
          color="bg-green-500/10 text-green-600 group-hover:bg-green-500/20"
        />
        <StatusCard
          title="Em Correção"
          value={needsAction}
          description="Aguardando ajustes do solicitante"
          icon={PenLine}
          color="bg-amber-500/10 text-amber-600 group-hover:bg-amber-500/20"
        />
      </div>

      {/* ── Tabela ─────────────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>Fila de Análise</CardTitle>
              <p className="text-sm text-muted-foreground">
                Prestações enviadas para revisão e aprovação
              </p>
            </div>
          </div>

          {/* Filtros */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar responsável ou projeto…"
                className="h-9 pl-9"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <Select value={selectedStatus} onValueChange={(v) => v !== null && setSelectedStatus(v as AccountabilityStatus | "all")}>
              <SelectTrigger className="w-48">
                <SelectValue>{selectedLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="overflow-x-auto p-4">
          <AnalysisTable
            search={search}
            status={selectedStatus}
            data={accountabilities}
            isLoading={isLoading}
            isError={isError}
          />
        </CardContent>
      </Card>
    </div>
  )
}
