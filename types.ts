
export type Workspace = 'Arama' | 'Kitaplığım' | 'Yazım Asistanı';

export interface Paper {
  id: string;
  doi?: string;
  title: string;
  authors: string[];
  year: number;
  citations: number;
  abstract?: string;
  methodology?: string;
  findings?: string;
  url?: string;
  isSaved?: boolean;
  source: 'OpenAlex' | 'Upload';
  analysisStatus: 'idle' | 'queued' | 'processing' | 'completed' | 'error';
  fileBlob?: File | Blob;
  fullText?: string;
}

export interface AnalysisRequest {
  paperId: string;
  doi: string;
  abstract: string;
}

export type LocalAPIType = 'Ollama' | 'OpenAI' | 'Unknown';

export type AIProvider = 'Oto' | 'Ollama' | 'Gemini';

export enum AIStatus {
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING'
}

export interface LocalModel {
  name: string;
  size?: number;
  family?: string;
}
