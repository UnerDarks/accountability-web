import { Clock, Download, FileText, Upload } from "lucide-react"

const actions = [
  {
    title: "Nova Prestação",
    icon: FileText,
    description: "Criar uma nova prestação de contas",
  },
  {
    title: "Importar Documento",
    icon: Upload,
    description: "Enviar notas ou comprovantes",
  },
  {
    title: "Exportar Relatório",
    icon: Download,
    description: "Baixar dados em PDF ou Excel",
  },
  {
    title: "Pendentes",
    icon: Clock,
    description: "Ver prestações aguardando análise",
  },
]

export function QuickActionsCard() {
  return (
    <>
    {actions.map((action) => (
      <button
        key={action.title}
        className="group flex flex-col items-start gap-3 rounded-lg border p-4 text-left transition-all duration-200 ease-out hover:scale-[1.03] hover:bg-muted hover:shadow-sm"
      >
        <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 transition-colors group-hover:bg-primary/20">
          <action.icon className="size-4 text-primary transition-transform group-hover:scale-110" />
        </div>

        <div className="space-y-1">
          <p className="text-sm leading-none font-medium">{action.title}</p>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {action.description}
          </p>
        </div>
      </button>
    ))}
    </>
  )
}
