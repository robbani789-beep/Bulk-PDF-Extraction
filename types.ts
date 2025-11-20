
export interface ProfileData {
  id: string;
  nameBangla: string;
  nameEnglish: string;
  mobile: string;
  llbUniversity: string;
  // Helper for UI to track which file this came from
  sourceFileName?: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR' // Global error, though individual file errors are handled separately
}

export interface FileUploadProps {
  onFilesSelect: (files: File[]) => void;
  disabled?: boolean;
}

export interface BatchItem {
  file: File;
  status: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'ERROR';
  data?: ProfileData;
  error?: string;
}
