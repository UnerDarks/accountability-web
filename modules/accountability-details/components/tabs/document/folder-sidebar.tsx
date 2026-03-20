"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { FolderRecord } from "@/modules/accountability-details/hooks/use-documents"
import { cn } from "@/lib/utils"
import { Folder, FolderOpen, FolderPlus, Search, Trash2 } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"

interface Props {
  active: string
  folders: FolderRecord[]
  getFolderCount: (folderId: string) => number
  onChange: (active: string) => void
  onAddFolder: () => void
  onDeleteFolder?: (folderId: string) => void
}

export function FolderSidebar({
  active,
  folders,
  getFolderCount,
  onChange,
  onAddFolder,
  onDeleteFolder,
}: Props) {
  const [search, setSearch] = useState("")
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const rootFolders = folders.filter((f) => !f.parentId)
  const filteredRoots = rootFolders.filter((f) =>
    f.label.toLowerCase().includes(search.toLowerCase())
  )

  const activeParentId = folders.find((f) => f.id === active)?.parentId
  const openRootId = activeParentId ?? active

  const totalFolders = rootFolders.length
  const totalFiles = rootFolders.reduce((acc, root) => {
    const children = folders.filter((c) => c.parentId === root.id)
    return (
      acc +
      getFolderCount(root.id) +
      children.reduce((a, c) => a + getFolderCount(c.id), 0)
    )
  }, 0)

  function renderFolder(folder: FolderRecord, indent = false) {
    const isActive = active === folder.id
    const count = getFolderCount(folder.id)

    return (
      <div key={folder.id} className="group relative">
        {/* tree line for subfolders */}
        {indent && (
          <div className="absolute left-[22px] top-0 bottom-0 w-px bg-border" />
        )}

        <button
          onClick={() => onChange(folder.id)}
          className={cn(
            "relative flex w-full items-center gap-2.5 rounded-md px-3 py-2 pr-9 text-sm transition-all duration-150",
            indent ? "pl-9" : "",
            isActive
              ? "bg-primary/8 text-foreground font-medium shadow-sm"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {isActive && (
            <motion.div
              layoutId="folder-indicator"
              className="absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2 rounded-r bg-primary"
              transition={{ type: "spring", stiffness: 450, damping: 30 }}
            />
          )}

          <div
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors",
              isActive
                ? "bg-amber-100 text-amber-600"
                : "bg-muted text-muted-foreground group-hover:bg-amber-50 group-hover:text-amber-500"
            )}
          >
            {isActive ? (
              <FolderOpen className="h-3.5 w-3.5" />
            ) : (
              <Folder className="h-3.5 w-3.5" />
            )}
          </div>

          <span className="flex-1 truncate text-left text-[13px]">{folder.label}</span>

          <Badge
            variant={isActive ? "default" : "secondary"}
            className={cn(
              "h-4 min-w-[20px] justify-center px-1.5 text-[10px] transition-opacity group-hover:opacity-0",
              isActive && "bg-primary/15 text-primary hover:bg-primary/15"
            )}
          >
            {count}
          </Badge>
        </button>

        {onDeleteFolder && (
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100 text-muted-foreground hover:text-red-500 hover:bg-red-50"
            onClick={(e) => {
              e.stopPropagation()
              setConfirmDeleteId(folder.id)
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        )}
      </div>
    )
  }

  const confirmFolder = confirmDeleteId
    ? folders.find((f) => f.id === confirmDeleteId)
    : null

  return (
    <div className="flex h-full w-[28%] min-w-[200px] flex-col border-r border-border">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
            Pastas
          </span>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {totalFolders} {totalFolders === 1 ? "pasta" : "pastas"} · {totalFiles}{" "}
            {totalFiles === 1 ? "arquivo" : "arquivos"}
          </p>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          title="Nova pasta"
          onClick={onAddFolder}
        >
          <FolderPlus className="h-4 w-4" />
        </Button>
      </div>

      {/* Search */}
      <div className="relative px-3 py-2.5">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Buscar pasta..."
          className="h-7 pl-7 text-xs bg-muted/40 border-transparent focus-visible:border-input focus-visible:bg-background"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Folder list */}
      <div className="flex-1 overflow-auto px-2 pb-2">
        {filteredRoots.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <Folder className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">
              {search ? "Nenhuma pasta encontrada" : "Nenhuma pasta criada"}
            </p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {filteredRoots.map((root) => {
              const children = folders.filter((f) => f.parentId === root.id)
              const isOpen = openRootId === root.id

              return (
                <div key={root.id}>
                  {renderFolder(root, false)}
                  <AnimatePresence initial={false}>
                    {isOpen &&
                      children.map((sub) => (
                        <motion.div
                          key={sub.id}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.18 }}
                        >
                          {renderFolder(sub, true)}
                        </motion.div>
                      ))}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Add folder — fixed at bottom */}
      <div className="border-t border-border p-2">
        <button
          onClick={onAddFolder}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <FolderPlus className="h-3.5 w-3.5 shrink-0" />
          <span>Adicionar pasta</span>
        </button>
      </div>

      <AlertDialog
        open={!!confirmDeleteId}
        onOpenChange={(open) => !open && setConfirmDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir pasta</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a pasta{" "}
              <strong>"{confirmFolder?.label}"</strong>? Os documentos dentro
              dela também serão removidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                if (confirmDeleteId) onDeleteFolder?.(confirmDeleteId)
                setConfirmDeleteId(null)
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
