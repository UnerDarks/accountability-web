"use client"

import { useState } from "react"
import { useAccountability } from "../../context/accountability-context"
import { useDocumentsApi } from "../../hooks/use-documents-api"
import { useHistoricQuery } from "../../hooks/queries/use-historic-query"
import { useCommentsQuery } from "../../hooks/queries/use-comments-query"
import { useOverviewQuery } from "../../hooks/queries/use-overview-query"
import { useReportDetailsQuery } from "../../hooks/queries/use-report-details-query"
import { useAddComment } from "../../hooks/mutations/use-add-comment"
import { UploadFile } from "../../types/upload-file"
import { DocumentType } from "../../types/Files"
import { AddFolderDialog } from "../dialog/add-folder/add-folder-dialog"
import { UploadFilesDialog } from "../dialog/upload-files/upload-files-dialog"
import { AccountabilityTabs } from "../tabs/accountability-tabs"
import { CommentsTab } from "../tabs/comments/comments-tab"
import { DocumentTab } from "../tabs/document/document-tab"
import { TimelineTab } from "../tabs/timeline/timeline-tab"
import { OverviewTab } from "../tabs/overview/overview-tab"
import { ReportTab } from "../tabs/report/report-tab"
import { ApprovalTab } from "../tabs/approval/approval-tab"

export function AccountabilityPanel() {
  const { id, general } = useAccountability()
  const { status } = general.values

  const {
    data: history = [],
    isLoading: isLoadingHistory,
    isError: isErrorHistory,
  } = useHistoricQuery(id)

  const {
    data: comments = [],
    isLoading: isLoadingComments,
    isError: isErrorComments,
  } = useCommentsQuery(id)

  const {
    data: overview,
    isLoading: isLoadingOverview,
    isError: isErrorOverview,
  } = useOverviewQuery(id)

  const {
    data: reportDetails,
    isLoading: isLoadingReport,
    isError: isErrorReport,
  } = useReportDetailsQuery(id)

  const addCommentMutation = useAddComment(id)

  const [active, setActive] = useState("overview")
  const [uploadOpen, setUploadOpen] = useState(false)
  const [addFolderOpen, setAddFolderOpen] = useState(false)
  const [addFolderParentId, setAddFolderParentId] = useState<string | undefined>()

  const { folders, addFiles, addFolder, getFolderCount } =
    useDocumentsApi(id)

  function handleUpload(files: UploadFile[], folderId: string, documentType: DocumentType) {
    addFiles(files, folderId, documentType)
  }

  function handleAddFolder(label: string) {
    addFolder(label, addFolderParentId)
  }

  function openAddRootFolder() {
    setAddFolderParentId(undefined)
    setAddFolderOpen(true)
  }

  function openAddSubfolder(parentId: string) {
    setAddFolderParentId(parentId)
    setAddFolderOpen(true)
  }

  const parentLabel = addFolderParentId
    ? folders.find((f) => f.id === addFolderParentId)?.label
    : undefined

  return (
    <div className="w-full">
      <AccountabilityTabs
        active={active}
        onChange={setActive}
        counts={{ comments: comments.length, report: reportDetails?.length ?? 0 }}
      />

      <div className="mt-6 rounded-lg">
        {active === "overview" && (
          <OverviewTab
            data={overview}
            isLoading={isLoadingOverview}
            isError={isErrorOverview}
          />
        )}
        {active === "documents" && (
          <DocumentTab
            accountabilityId={id}
            folders={folders}
            getFolderCount={getFolderCount}
            onNewFile={() => setUploadOpen(true)}
            onAddRootFolder={openAddRootFolder}
            onAddSubfolder={openAddSubfolder}
          />
        )}
        {active === "report" && (
          <ReportTab
            data={reportDetails}
            isLoading={isLoadingReport}
            isError={isErrorReport}
          />
        )}
        {active === "comments" && (
          <CommentsTab
            comments={comments}
            isLoading={isLoadingComments}
            isError={isErrorComments}
            isSending={addCommentMutation.isPending}
            onSend={(content) => addCommentMutation.mutate(content)}
          />
        )}
        {active === "timeline" && status && (
          <TimelineTab
            status={status}
            history={history}
            isLoadingHistory={isLoadingHistory}
            isErrorHistory={isErrorHistory}
          />
        )}
        {active === "approval" && status && (
          <ApprovalTab accountabilityId={id} status={status} />
        )}
      </div>

      <UploadFilesDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUpload={handleUpload}
        folders={folders}
      />

      <AddFolderDialog
        open={addFolderOpen}
        onOpenChange={setAddFolderOpen}
        onAdd={handleAddFolder}
        parentLabel={parentLabel}
      />
    </div>
  )
}
