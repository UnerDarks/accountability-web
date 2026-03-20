import { formatBytes } from "@/utils/format-bytes"
import { UploadFile } from "../types/upload-file"

export function totalSize(files: UploadFile[]): string {
  const total = files.reduce((acc, f) => acc + f.file.size, 0)
  return formatBytes(total)
}
 