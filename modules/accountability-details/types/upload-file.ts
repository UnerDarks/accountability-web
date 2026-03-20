export interface UploadFile {
  id: string;
  file: globalThis.File;
  progress: number;
  status: "uploading" | "done" | "error";
}