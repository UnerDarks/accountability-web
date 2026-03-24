import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { RecentAccountability } from "../../model/DashboardModel"

// ─── Status helpers ────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<string, string> = {
  DRAFT:                "Rascunho",
  SUBMITTED:            "Enviada",
  RESUBMITTED:          "Reenviada",
  UNDER_REVIEW:         "Em revisão",
  ADJUSTMENT_REQUESTED: "Ajuste solicitado",
  READY_FOR_APPROVAL:   "Pronta p/ aprovação",
  APPROVED:             "Aprovada",
  REJECTED:             "Rejeitada",
  CANCELLED:            "Cancelada",
}

const STATUS_CLASS: Record<string, string> = {
  DRAFT:                "border-slate-400/40 bg-slate-400/10 text-slate-500",
  SUBMITTED:            "border-blue-400/40 bg-blue-400/10 text-blue-600",
  RESUBMITTED:          "border-blue-400/40 bg-blue-400/10 text-blue-600",
  UNDER_REVIEW:         "border-amber-400/40 bg-amber-400/10 text-amber-600",
  ADJUSTMENT_REQUESTED: "border-orange-400/40 bg-orange-400/10 text-orange-600",
  READY_FOR_APPROVAL:   "border-violet-400/40 bg-violet-400/10 text-violet-600",
  APPROVED:             "border-green-400/40 bg-green-400/10 text-green-600",
  REJECTED:             "border-red-400/40 bg-red-400/10 text-red-600",
  CANCELLED:            "border-slate-400/40 bg-slate-400/10 text-slate-500",
}

const TYPE_LABEL: Record<string, string> = {
  MONTHLY:       "Mensal",
  QUARTERLY:     "Trimestral",
  ANNUAL:        "Anual",
  EXTRAORDINARY: "Extraordinária",
}

function formatCurrencyBR(value: number | null) {
  if (value == null) return "—"
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
  }).format(new Date(iso))
}

// ─── Skeleton row ──────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <TableRow>
      <TableCell><Skeleton className="h-3 w-20" /></TableCell>
      <TableCell><Skeleton className="h-3 w-12" /></TableCell>
      <TableCell><Skeleton className="h-3 w-40" /></TableCell>
      <TableCell className="text-right"><Skeleton className="ml-auto h-3 w-20" /></TableCell>
      <TableCell><Skeleton className="h-5 w-24 rounded-full" /></TableCell>
    </TableRow>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────

interface Props {
  entries: RecentAccountability[]
  isLoading?: boolean
}

export function RecentEntriesTable({ entries, isLoading }: Props) {
  const heads = ["Data", "Código", "Título", "Valor", "Status"]

  return (
    <Table className="w-full">
      <TableHeader className="bg-muted/40">
        <TableRow>
          {heads.map((h) => (
            <TableHead key={h} className={h === "Valor" ? "text-right" : ""}>
              {h}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
        ) : entries.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={5}
              className="py-10 text-center text-sm text-muted-foreground"
            >
              Nenhuma prestação registrada ainda.
            </TableCell>
          </TableRow>
        ) : (
          entries.map((entry) => (
            <TableRow
              key={entry.id}
              className="transition-colors hover:bg-muted/50"
            >
              <TableCell className="text-muted-foreground text-sm">
                {formatDate(entry.updatedAt)}
              </TableCell>

              <TableCell className="font-mono text-xs text-muted-foreground">
                {entry.code}
              </TableCell>

              <TableCell className="max-w-[200px] truncate font-medium">
                {entry.title}
                {entry.type && (
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                    {TYPE_LABEL[entry.type] ?? entry.type}
                  </span>
                )}
              </TableCell>

              <TableCell className="text-right font-medium">
                {formatCurrencyBR(entry.totalAmount)}
              </TableCell>

              <TableCell>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs",
                    STATUS_CLASS[entry.status] ?? "border-slate-400/40 bg-slate-400/10 text-slate-500",
                  )}
                >
                  {STATUS_LABEL[entry.status] ?? entry.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}
