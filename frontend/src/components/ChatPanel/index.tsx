import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Avatar, Button, Input } from 'antd';
import { SendOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons';
import MarkdownRender from '@/components/MarkdownRender';
import type { Message } from '@/types';

interface ChatPanelProps {
  messages: Message[];
  onSend: (text: string) => void;
  loading?: boolean;
  placeholder?: string;
  /** Optional element rendered above the input (e.g. quick suggestions). */
  toolbar?: React.ReactNode;
}

export default function ChatPanel({
  messages,
  onSend,
  loading = false,
  placeholder = '与 AI 对话…按 Enter 发送，Shift + Enter 换行',
  toolbar,
}: ChatPanelProps) {
  const [draft, setDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new content arrives.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const submit = () => {
    const value = draft.trim();
    if (!value || loading) return;
    onSend(value);
    setDraft('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="chat-panel">
      <div ref={listRef} className="chat-panel__list">
        {messages.length === 0 && (
          <div className="chat-panel__empty">
            <div className="chat-panel__empty-mark">
              <span>对</span>
              <span>话</span>
            </div>
            <p className="chat-panel__empty-text">
              开启一段对话，让 AI 替你处理琐碎的运营工作。
            </p>
          </div>
        )}

        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={idx}
              className={`chat-bubble chat-bubble--${isUser ? 'user' : 'assistant'}`}
            >
              <Avatar
                size={36}
                className="chat-bubble__avatar"
                style={{
                  background: isUser ? '#1677ff' : '#0b1f3a',
                  color: '#fff',
                }}
                icon={isUser ? <UserOutlined /> : <RobotOutlined />}
              />
              <div className="chat-bubble__body">
                <div className="chat-bubble__meta">
                  <span className="chat-bubble__role">
                    {isUser ? '你' : 'AI 助手'}
                  </span>
                  {msg.timestamp && (
                    <span className="chat-bubble__time">{msg.timestamp}</span>
                  )}
                </div>
                <div className="chat-bubble__content">
                  <MarkdownRender content={msg.content} />
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="chat-bubble chat-bubble--assistant">
            <Avatar
              size={36}
              className="chat-bubble__avatar"
              style={{ background: '#0b1f3a', color: '#fff' }}
              icon={<RobotOutlined />}
            />
            <div className="chat-bubble__body">
              <div className="chat-bubble__meta">
                <span className="chat-bubble__role">AI 助手</span>
              </div>
              <div className="chat-bubble__content">
                <span className="chat-typing">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="chat-panel__composer">
        {toolbar && <div className="chat-panel__toolbar">{toolbar}</div>}
        <div className="chat-panel__input-row">
          <Input.TextArea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoSize={{ minRows: 2, maxRows: 6 }}
            disabled={loading}
            className="chat-panel__textarea"
          />
          <Button
            type="primary"
            size="large"
            icon={<SendOutlined />}
            loading={loading}
            disabled={!draft.trim()}
            onClick={submit}
            className="chat-panel__send"
          >
            发送
          </Button>
        </div>
      </div>
    </div>
  );
}
