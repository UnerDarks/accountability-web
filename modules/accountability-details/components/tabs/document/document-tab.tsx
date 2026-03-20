import { useMemo, useState } from "react"
import { FolderRecord } from "@/modules/accountability-details/hooks/use-documents"
import { FileRecord } from "@/modules/accountability-details/types/Files"
import { useFilesQuery } from "@/modules/accountability-details/hooks/queries/use-files-query"
import { useDeleteFile } from "@/modules/accountability-details/hooks/mutations/use-delete-file"
import { useDeleteFolder } from "@/modules/accountability-details/hooks/mutations/use-delete-folder"
import { createFilesColumns } from "./table/files-columns"
import { FilesTable } from "./table/files-table"
import { FolderSidebar } from "./folder-sidebar"

interface Props {
  accountabilityId: string
  folders: FolderRecord[]
  getFolderCount: (folderId: string) => number
  onNewFile?: () => void
  onAddRootFolder?: () => void
  onAddSubfolder?: (parentId: string) => void
}

export function DocumentTab({
  accountabilityId,
  folders,
  getFolderCount,
  onNewFile,
  onAddRootFolder,
  onAddSubfolder,
}: Props) {
  const [activeFolder, setActiveFolder] = useState(folders[0]?.id ?? "")

  const activeRecord = folders.find((f) => f.id === activeFolder)
  const parentRecord = activeRecord?.parentId
    ? folders.find((f) => f.id === activeRecord.parentId)
    : undefined

  const breadcrumb = parentRecord
    ? [
        { id: parentRecord.id, label: parentRecord.label },
        { id: activeFolder, label: activeRecord?.label ?? "" },
      ]
    : [{ id: activeFolder, label: activeRecord?.label ?? "" }]

  const { data: folderFiles = [], isLoading: isLoadingFiles } = useFilesQuery(activeFolder)

  const deleteFile = useDeleteFile()
  const deleteFolder = useDeleteFolder(accountabilityId)

  function handleDeleteFolder(folderId: string) {
    deleteFolder.mutate(folderId, {
      onSuccess: () => {
        if (activeFolder === folderId) {
          const remaining = folders.filter((f) => f.id !== folderId)
          setActiveFolder(remaining[0]?.id ?? "")
        }
      },
    })
  }

  const columns = useMemo(
    () =>
      createFilesColumns({
        onView: (file: FileRecord) => window.open(file.fileUrl, "_blank"),
        onDelete: (file: FileRecord) =>
          deleteFile.mutate({ fileId: file.id, folderId: file.folderId }),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const subfolders = folders.filter((f) => f.parentId === activeFolder)

  return (
    <div className="flex h-[80vh] rounded-lg border border-border shadow-sm">
      <FolderSidebar
        active={activeFolder}
        folders={folders}
        getFolderCount={getFolderCount}
        onChange={setActiveFolder}
        onAddFolder={onAddRootFolder ?? (() => {})}
        onDeleteFolder={handleDeleteFolder}
      />

      <FilesTable
        breadcrumb={breadcrumb}
        onBreadcrumbClick={setActiveFolder}
        columns={columns}
        data={folderFiles}
        isLoading={isLoadingFiles}
        subfolders={subfolders}
        getFolderCount={getFolderCount}
        onSubfolderClick={setActiveFolder}
        onDeleteSubfolder={handleDeleteFolder}
        onNewFile={onNewFile}
        onAddSubfolder={activeFolder ? () => onAddSubfolder?.(activeFolder) : undefined}
      />
    </div>
  )
}
