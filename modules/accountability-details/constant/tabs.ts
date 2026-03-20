import { FileSpreadsheet, FileText, GitCommitHorizontal, LayoutDashboard, MessageSquare } from "lucide-react";

export const tabs = [
  { id: "overview",   label: "Visão Geral",  icon: LayoutDashboard },
  { id: "documents",  label: "Documentos",   icon: FileText },
  { id: "report",     label: "Relatório",    icon: FileSpreadsheet },
  { id: "comments",   label: "Comentários",  icon: MessageSquare },
  { id: "timeline",   label: "Timeline",     icon: GitCommitHorizontal },
]
