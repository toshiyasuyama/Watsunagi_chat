export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
}

export interface Message {
  id: number;
  role: MessageRole;
  content: string;
  tags?: string[];
}

export interface KnowledgeEntry {
  id: string;
  user: string;
  content: string;
  tags: string[];
  timestamp: Date;
}