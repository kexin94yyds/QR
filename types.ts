export interface FileUploadResponse {
  success: boolean;
  key?: string;
  link?: string;
  expiry?: string;
  error?: number;
  message?: string;
}

export interface AIAnalysisResult {
  title: string;
  summary: string;
}

export enum UploadStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type FileType = 'text' | 'image' | 'binary' | 'pdf';