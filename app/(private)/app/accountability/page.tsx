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
import { useDebounce } from "@/hooks/use-debounce"
import { StatusCard } from "@/components/cards/status-card"
import { AccountabilitiesTable } from "@/modules/accountability/components/table/accontabilities-table"
import { AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import { CreateAccountabilityDialog } from "@/modules/accountability/components/dialog/create-accountability-dialog"
import { useAccountabilitiesQuery } from "@/modules/accountability/hooks/queries/use-accountabilities-query"
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Plus,
  Search,
  Calendar,
} from "lucide-react"
import { useState  } from "react"

type StatusOption = {
  label: string
  value: AccountabilityStatus | "all"
}

export const status: StatusOption[] = [
  { label: "Todos",                value: "all" },
  { label: "Rascunho",             value: "DRAFT" },
  { label: "Enviado",              value: "SUBMITTED" },
  { label: "Em Análise",           value: "UNDER_REVIEW" },
  { label: "Ajuste Solicitado",    value: "ADJUSTMENT_REQUESTED" },
  { label: "Reenviado",            value: "RESUBMITTED" },
  { label: "Pronto p/ Aprovação",  value: "READY_FOR_APPROVAL" },
  { label: "Aprovado",             value: "APPROVED" },
  { label: "Rejeitado",            value: "REJECTED" },
  { label: "Cancelado",            value: "CANCELLED" },
]


export default function AccountabilityPage() {
  const [selectedStatus, setSelectedStatus] = useState<AccountabilityStatus | "all">("all")
  const [searchInput, setSearchInput] = useState("")
  const [createOpen, setCreateOpen] = useState(false)

  const { data: accountabilities = [], isLoading, isError } = useAccountabilitiesQuery()

const selectedStatusLabel =
  status.find((s) => s.value === selectedStatus)?.label

  const search = useDebounce(searchInput, 300)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Prestações de Contas</h1>

          <p className="text-sm text-muted-foreground">
            Registre relatórios, acompanhe tarefas e gerencie dados de
            accountability
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="size-4" />
            Exportar
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="border-0">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatusCard
              title="Aprovados"
              value={accountabilities.filter((a) => a.status === "APPROVED").length}
              description="prestações aprovadas"
              icon={CheckCircle}
              color="bg-green-500/10 text-green-600 group-hover:bg-green-500/20"
            />

            <StatusCard
              title="Em Análise"
              value={accountabilities.filter((a) =>
                a.status === "UNDER_REVIEW" || a.status === "READY_FOR_APPROVAL"
              ).length}
              description="aguardando análise"
              icon={Search}
              color="bg-blue-500/10 text-blue-600 group-hover:bg-blue-500/20"
            />

            <StatusCard
              title="Em Andamento"
              value={accountabilities.filter((a) =>
                a.status === "DRAFT" || a.status === "SUBMITTED" || a.status === "RESUBMITTED"
              ).length}
              description="sendo preenchidas"
              icon={Clock}
              color="bg-yellow-500/10 text-yellow-600 group-hover:bg-yellow-500/20"
            />

            <StatusCard
              title="Com Ajuste"
              value={accountabilities.filter((a) =>
                a.status === "ADJUSTMENT_REQUESTED" || a.status === "REJECTED"
              ).length}
              description="precisam de atenção"
              icon={AlertTriangle}
              color="bg-red-500/10 text-red-600 group-hover:bg-red-500/20"
            />
          </div>
        </div>

        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle>Registros de Prestação de Contas</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Visualize, filtre e gerencie os registros enviados
                </p>
              </div>

              <Button size="sm" className="gap-2" onClick={() => setCreateOpen(true)}>
                <Plus className="size-4" />
                Novo Registro
              </Button>
            </div>

            {/* filtros */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:w-80">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar responsável ou projeto..."
                  className="h-9 pl-9"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={selectedStatus}
                  onValueChange={(v) => v !== null && setSelectedStatus(v as AccountabilityStatus | "all")}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue>
                      {selectedStatusLabel}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    {status.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm" className="gap-2">
                  <Calendar className="size-4" />
                  Data
                </Button>

                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="size-4" />
                  Exportar
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-4 overflow-x-auto">
            <AccountabilitiesTable
              search={search}
              status={selectedStatus}
              data={accountabilities}
              isLoading={isLoading}
              isError={isError}
            />
          </CardContent>
        </Card>
      </div>

      <CreateAccountabilityDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
