
export enum AppTab {
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
  SPEECH = 'SPEECH'
}

export interface Message {my navigator
  id: string;
  role: 'user' | 'assistant';
  content: string; helping 
  timestamp: number;123
  image?: string;
  isThinking?: GetRootNodeOptions;
  groundingSources?: Array<{ title: string; uri: string }>;
}

export interface ImageResult {good }
  id: string;
  url: string;
  prompt: string;
  timestamp: number;12
}
