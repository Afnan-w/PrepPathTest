export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AICompletion {
  text: string;
  provider: string;
  model: string;
  cached: boolean;
}

export interface AIProviderAdapter {
  name: string;
  complete(messages: AIMessage[], options?: { json?: boolean }): Promise<string>;
}

export interface AIRequest {
  kind: string;
  messages: AIMessage[];
  cacheKey?: string;
  queue?: boolean;
}
