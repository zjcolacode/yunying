import request from './request';
import { fetchSSE, type SSEOptions } from './sse';
import type {
  ApiResponse,
  ChatSession,
  CopywritingInput,
  MarketingInput,
  Message,
} from '@/types';

// ---------- 客服对话 ----------
export const chatApi = {
  /**
   * Send a chat message via SSE. Returns an AbortController so callers
   * can cancel the stream (e.g. when the user navigates away).
   */
  sendMessage(
    sessionId: string,
    content: string,
    handlers: Pick<SSEOptions, 'onMessage' | 'onComplete' | 'onError'>,
  ): AbortController {
    return fetchSSE({
      url: '/api/chat/send',
      method: 'POST',
      body: { session_id: sessionId, message: content },
      ...handlers,
    });
  },

  getHistory: (sessionId: string) =>
    request.get<ApiResponse<Message[]>, ApiResponse<Message[]>>(
      `/chat/history/${sessionId}`,
    ),

  getSessions: () =>
    request.get<ApiResponse<ChatSession[]>, ApiResponse<ChatSession[]>>(
      '/chat/sessions',
    ),
};

// ---------- 商品文案 ----------
export const copywritingApi = {
  generate: (data: CopywritingInput) =>
    request.post<ApiResponse, ApiResponse>('/copywriting/generate', data),

  getHistory: () =>
    request.get<ApiResponse, ApiResponse>('/copywriting/history'),
};

// ---------- 营销内容 ----------
export const marketingApi = {
  generate: (data: MarketingInput) =>
    request.post<ApiResponse, ApiResponse>('/marketing/generate', data),

  getHistory: () => request.get<ApiResponse, ApiResponse>('/marketing/history'),
};

// ---------- 评价分析 ----------
export const reviewApi = {
  analyze: (data: unknown) =>
    request.post<ApiResponse, ApiResponse>('/reviews/analyze', data),

  getHistory: () => request.get<ApiResponse, ApiResponse>('/reviews/history'),
};

// ---------- 数据看板 ----------
export const dashboardApi = {
  getOverview: () => request.get<ApiResponse, ApiResponse>('/dashboard/overview'),

  getChartData: (type: string) =>
    request.get<ApiResponse, ApiResponse>(`/dashboard/chart/${type}`),

  getAiInsight: () =>
    request.post<ApiResponse, ApiResponse>('/dashboard/ai-insight'),
};
