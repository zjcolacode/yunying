// Global type definitions shared across the application.

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface CopywritingInput {
  product_name: string;
  category: string;
  selling_points: string;
  target_audience: string;
  price_range: string;
  platform: string;
}

export type MarketingScene = 'promotion' | 'social_media' | 'sms' | 'live_script';

export interface MarketingInput {
  scene_type: MarketingScene;
  params: Record<string, string>;
}

export interface ChatSession {
  session_id: string;
  title?: string;
  updated_at?: string;
}

export interface DashboardOverview {
  [key: string]: unknown;
}
