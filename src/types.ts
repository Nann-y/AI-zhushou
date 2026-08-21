export type AssistantMode = "快速模式" | "深度推理" | "视觉专家";

export interface AttachmentItem {
  id: string;
  name: string;
  type: "image" | "document" | "code" | "pdf" | "spreadsheet" | "file";
  size?: number;
  mimeType: string;
  data: string; // base64 string or content string
  previewUrl?: string; // image preview url
  textContent?: string; // parsed text for text/code/log files
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  mode?: AssistantMode;
  attachment?: AttachmentItem; // backward compatible single
  attachments?: AttachmentItem[]; // multiple attachments
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  isPinned?: boolean;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface PresetQuestion {
  id: string;
  title: string;
  prompt: string;
  category?: string;
}
