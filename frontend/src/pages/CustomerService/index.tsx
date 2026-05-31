import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button, List, Typography, Space, message as antMessage } from 'antd';
import { PlusOutlined, MessageOutlined, RobotOutlined } from '@ant-design/icons';
import ChatPanel from '@/components/ChatPanel';
import { fetchSSE } from '@/services/sse';
import request from '@/services/request';
import type { Message } from '@/types';

const { Text } = Typography;

const CustomerService: React.FC = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // 加载会话列表
  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const res = await request.get('/chat/sessions');
      setSessions(res.data || []);
    } catch (e) {
      /* ignore */
    }
  };

  // 创建新会话
  const createNewSession = async () => {
    try {
      const res = await request.post('/chat/new-session');
      const newId = res.data.session_id;
      setCurrentSessionId(newId);
      setMessages([]);
      loadSessions();
    } catch (e) {
      /* ignore */
    }
  };

  // 加载会话历史
  const loadHistory = async (sessionId: string) => {
    setCurrentSessionId(sessionId);
    try {
      const res = await request.get(`/chat/history/${sessionId}`);
      setMessages(res.data || []);
    } catch (e) {
      /* ignore */
    }
  };

  // 发送消息（SSE流式）
  const handleSend = useCallback(
    (content: string) => {
      if (!content.trim() || loading) return;

      const userMsg: Message = {
        role: 'user',
        content,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setLoading(true);

      let sessionId = currentSessionId;
      if (!sessionId) {
        sessionId = crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString();
        setCurrentSessionId(sessionId);
      }

      let aiContent = '';
      const aiMsg: Message = {
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);

      const controller = fetchSSE({
        url: '/api/chat/send',
        method: 'POST',
        body: { session_id: sessionId, message: content },
        onMessage: (chunk: string) => {
          try {
            const data = JSON.parse(chunk);
            if (data.content) {
              aiContent += data.content;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  ...aiMsg,
                  content: aiContent,
                };
                return updated;
              });
            }
            if (data.session_id && !currentSessionId) {
              setCurrentSessionId(data.session_id);
            }
          } catch (e) {
            /* ignore parse errors for [DONE] etc. */
          }
        },
        onComplete: () => {
          setLoading(false);
          loadSessions();
        },
        onError: () => {
          setLoading(false);
          antMessage.error('回复生成失败，请重试');
        },
      });
      abortRef.current = controller;
    },
    [currentSessionId, loading],
  );

  return (
    <div className="flex h-full">
      {/* 左侧会话列表 */}
      <div className="w-[280px] border-r border-gray-200 bg-white flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            block
            onClick={createNewSession}
          >
            新建对话
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          <List
            dataSource={sessions}
            renderItem={(item: any) => (
              <List.Item
                className={`cursor-pointer rounded-lg px-3 py-2 mb-1 hover:bg-blue-50 ${
                  currentSessionId === item.session_id
                    ? 'bg-blue-50 border-l-2 border-blue-500'
                    : ''
                }`}
                onClick={() => loadHistory(item.session_id)}
              >
                <Space>
                  <MessageOutlined className="text-gray-400" />
                  <Text ellipsis className="max-w-[180px]">
                    {item.title}
                  </Text>
                </Space>
              </List.Item>
            )}
          />
        </div>
      </div>
      {/* 右侧聊天区 */}
      <div className="flex-1 flex flex-col">
        {currentSessionId || messages.length > 0 ? (
          <ChatPanel
            messages={messages}
            onSend={handleSend}
            loading={loading}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center flex-col gap-4 text-gray-400">
            <RobotOutlined style={{ fontSize: 64 }} />
            <Text type="secondary">选择一个会话或新建对话开始</Text>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={createNewSession}
            >
              开始新对话
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerService;
