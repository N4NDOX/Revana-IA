export type ChatRole = 'user' | 'bot';

export type ChatMode = 'builder' | 'standard' | 'fast';

export type Language = 'en' | 'pt' | 'es' | 'pt-PT';

export interface FileContent {
  filePath: string;
  fileContent: string;
}

export interface WebsiteModificationResponse {
    files: FileContent[];
    summaryOfChanges: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  files?: FileContent[];
  timestamp?: string;
  imagePreviewUrl?: string;
}