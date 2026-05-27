export interface LLMProxyRequest {
  endpoint: string;
  clientId: string;
  clientSecret: string;
  messages: { role: string; content: string }[];
  model?: string;
}

export interface LLMUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  prompt_tokens_details?: Record<string, number>;
  completion_tokens_details?: Record<string, number>;
}

export interface LLMProxyResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: any;
  time: number;
  isBlocked: boolean;
}

export interface ProxyMetadata {
  provider: string;
  model: string;
  routingType: string;
  isFallback: boolean;
  routingMessage: string;
  guardMessage: string;
  guardScore: number;
  topic: string;
  topicScore: number;
}

export interface LLMCostInfo {
  inputCost: number;
  outputCost: number;
  totalCost: number;
  savingsPercent: number;
  comparedTo: string;
}
