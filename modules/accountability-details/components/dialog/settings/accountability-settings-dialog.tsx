"use client";

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import {
  Bell,
  FileText,
  LucideIcon,
  Scale,
  Settings,
  Users2,
  X,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useAccountability } from "../../../context/accountability-context"
import { GeneralTab } from "../../tabs/settings/general-tab"
import { DocumentsTab } from "../../tabs/settings/documents-tab"
import { ValidationsTab } from "../../tabs/settings/validations-tab"
import { NotificationsTab } from "../../tabs/settings/notifications-tab"

interface Props {
  active: boolean
  onChange: (open: boolean) => void
}

type ItemNavRecord = {
  title: string
  icon: LucideIcon
}

export function AccountabilitySettingsDialog({ active, onChange }: Props) {
  const [activeTab, setActiveTab] = useState("Geral")
  const [isSaving, setIsSaving] = useState(false)

  const { general, documents, validations, notifications, isDirty, saveAll, resetAll } = useAccountability()

  useEffect(() => {
    if (active) setActiveTab("Geral")
  }, [active])

  function handleCancel() {
    resetAll()
    onChange(false)
  }

  async function handleSave() {
    setIsSaving(true)
    try {
      await saveAll()
      onChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  const itemNav: ItemNavRecord[] = [
    { title: "Geral", icon: Settings },
    { title: "Documentos", icon: FileText },
    { title: "Validações", icon: Scale },
    { title: "Permissões", icon: Users2 },
    { title: "Notificações", icon: Bell },
  ]

  const contentMap: Record<string, React.ReactNode> = {
    Geral: <GeneralTab values={general.values} setField={general.setField} />,
    Documentos: <DocumentsTab values={documents.values} setField={documents.setField} />,
    Validações: <ValidationsTab values={validations.values} setField={validations.setField} />,
    Permissões: <div className="text-sm text-muted-foreground">Em breve</div>,
    Notificações: <NotificationsTab values={notifications.values} noChannelActive={notifications.noChannelActive} setField={notifications.setField} />,
  }

  return (
    <Dialog open={active} onOpenChange={onChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[98vw] overflow-hidden rounded-xl p-0 md:max-w-200"
      >
        <div className="flex h-[75vh]">
          {/* SIDEBAR */}
          <aside className="w-56 border-r bg-muted/20">
            <div className="border-b px-4 py-3">
              <h2 className="text-sm font-semibold">Configurações</h2>
            </div>

            <nav className="space-y-1 p-2">
              {itemNav.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.title

                return (
                  <button
                    key={item.title}
                    onClick={() => setActiveTab(item.title)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-all duration-150",
                      isActive
                        ? "bg-accent font-medium text-primary shadow-sm"
                        : "text-muted-foreground hover:bg-accent/50"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        isActive ? "text-primary" : "text-muted-foreground"
                      )}
                    />
                    {item.title}
                  </button>
                )
              })}
            </nav>
          </aside>

          {/* CONTENT */}
          <section className="flex flex-1 flex-col bg-background">
            {/* HEADER */}
            <div className="flex items-center justify-between border-b px-8 py-5">
              <h3 className="text-sm font-semibold tracking-tight">{activeTab}</h3>
              <button
                onClick={handleCancel}
                className="rounded-sm opacity-70 hover:opacity-100 transition-opacity"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* BODY */}
            <div className="flex-1 overflow-y-auto px-8 py-6">
              <div className="max-w-2xl">{contentMap[activeTab]}</div>
            </div>

            {/* FOOTER */}
            <div className="flex items-center justify-between border-t bg-muted/10 px-8 py-4">
              <span className="text-xs text-muted-foreground">
                {isDirty ? "Há alterações não salvas" : "Todas as alterações foram salvas"}
              </span>

              <div className="flex gap-2">
                <Button variant="ghost" onClick={handleCancel}>
                  Cancelar
                </Button>

                <Button onClick={handleSave} disabled={!isDirty || isSaving}>
                  {isSaving ? "Salvando..." : "Salvar alterações"}
                </Button>
              </div>
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}
