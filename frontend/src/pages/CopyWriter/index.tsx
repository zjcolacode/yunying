import React, { useState, useCallback } from 'react';
import { Form, Input, Select, Radio, Button, Card, Tabs, List, Tag, Typography, message } from 'antd';
import { CopyOutlined, ThunderboltOutlined, HistoryOutlined } from '@ant-design/icons';
import StreamText from '@/components/StreamText';
import MarkdownRender from '@/components/MarkdownRender';
import { fetchSSE } from '@/services/sse';
import request from '@/services/request';

const { TextArea } = Input;
const { Paragraph } = Typography;

// 平台选项
const PLATFORMS = [
  { label: '淘宝/天猫', value: 'taobao' },
  { label: '京东', value: 'jd' },
  { label: '拼多多', value: 'pdd' },
  { label: '抖音电商', value: 'douyin' },
];

// 类目选项
const CATEGORIES = [
  '服装鞋包', '数码电器', '美妆护肤', '食品饮料',
  '家居家装', '运动户外', '母婴用品', '其他',
];

interface HistoryItem {
  id: number;
  product_name: string;
  platform: string;
  generated_content: string;
  created_at: string | null;
}

const CopyWriter: React.FC = () => {
  const [form] = Form.useForm();
  const [generating, setGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [streamDone, setStreamDone] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState('current');

  // 生成文案
  const handleGenerate = useCallback(async () => {
    try {
      const values = await form.validateFields();
      setGenerating(true);
      setGeneratedContent('');
      setStreamDone(false);
      setActiveTab('current');

      let content = '';
      fetchSSE({
        url: '/api/copywriting/generate',
        method: 'POST',
        body: { ...values, content_type: values.content_type || 'all' },
        onMessage: (chunk: string) => {
          try {
            const data = JSON.parse(chunk);
            if (data.content) {
              content += data.content;
              setGeneratedContent(content);
            }
          } catch {
            // ignore parse errors for non-JSON chunks
          }
        },
        onComplete: () => {
          setGenerating(false);
          setStreamDone(true);
        },
        onError: () => {
          setGenerating(false);
          message.error('生成失败，请重试');
        },
      });
    } catch {
      // form validation failed
    }
  }, [form]);

  // 加载历史
  const loadHistory = async () => {
    try {
      const res = await request.get('/copywriting/history');
      const data = (res as unknown as { data: HistoryItem[] }).data;
      setHistory(data || []);
    } catch {
      // ignore
    }
  };

  // 复制文案
  const copyContent = (text: string) => {
    navigator.clipboard.writeText(text);
    message.success('已复制到剪贴板');
  };

  return (
    <div className="flex h-full gap-4 p-4">
      {/* 左侧表单 */}
      <Card className="w-[40%] overflow-y-auto" title="商品信息">
        <Form
          form={form}
          layout="vertical"
          initialValues={{ platform: 'taobao', content_type: 'all' }}
        >
          <Form.Item
            name="product_name"
            label="商品名称"
            rules={[{ required: true, message: '请输入商品名称' }]}
          >
            <Input placeholder="例如：轻薄羽绒服" />
          </Form.Item>
          <Form.Item name="category" label="商品类目" rules={[{ required: true, message: '请选择商品类目' }]}>
            <Select
              placeholder="选择类目"
              options={CATEGORIES.map((c) => ({ label: c, value: c }))}
            />
          </Form.Item>
          <Form.Item
            name="selling_points"
            label="核心卖点"
            rules={[{ required: true, message: '请输入核心卖点' }]}
          >
            <TextArea
              rows={3}
              placeholder="多个卖点用逗号分隔，例如：90%白鹅绒，轻至200g，防风防水"
            />
          </Form.Item>
          <Form.Item name="target_audience" label="目标人群">
            <Input placeholder="例如：25-35岁都市白领女性" />
          </Form.Item>
          <Form.Item name="price_range" label="价格区间">
            <Input placeholder="例如：299-599元" />
          </Form.Item>
          <Form.Item name="platform" label="目标平台">
            <Radio.Group options={PLATFORMS} optionType="button" buttonStyle="solid" />
          </Form.Item>
          <Form.Item name="content_type" label="生成内容">
            <Radio.Group>
              <Radio value="all">完整文案</Radio>
              <Radio value="title">仅标题</Radio>
              <Radio value="description">仅详情</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              icon={<ThunderboltOutlined />}
              block
              size="large"
              loading={generating}
              onClick={handleGenerate}
            >
              AI 生成文案
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* 右侧展示 */}
      <Card
        className="flex-1 overflow-y-auto"
        styles={{ body: { height: '100%', display: 'flex', flexDirection: 'column' } }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key);
            if (key === 'history') loadHistory();
          }}
          items={[
            {
              key: 'current',
              label: (
                <span>
                  <ThunderboltOutlined /> 当前生成
                </span>
              ),
              children: (
                <div className="flex-1 overflow-y-auto">
                  {generatedContent ? (
                    <>
                      {streamDone ? (
                        <MarkdownRender content={generatedContent} />
                      ) : (
                        <StreamText text={generatedContent} done={streamDone} />
                      )}
                      {streamDone && (
                        <div className="mt-4 text-right">
                          <Button
                            icon={<CopyOutlined />}
                            onClick={() => copyContent(generatedContent)}
                          >
                            复制全文
                          </Button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center text-gray-400 py-20">
                      <ThunderboltOutlined style={{ fontSize: 48 }} />
                      <p className="mt-4">填写商品信息后点击生成</p>
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'history',
              label: (
                <span>
                  <HistoryOutlined /> 历史记录
                </span>
              ),
              children: (
                <List
                  dataSource={history}
                  renderItem={(item: HistoryItem) => (
                    <List.Item>
                      <Card
                        size="small"
                        className="w-full"
                        title={item.product_name}
                        extra={
                          <Tag>
                            {PLATFORMS.find((p) => p.value === item.platform)?.label ||
                              item.platform}
                          </Tag>
                        }
                      >
                        <Paragraph
                          ellipsis={{ rows: 3, expandable: true, symbol: '展开' }}
                        >
                          {item.generated_content}
                        </Paragraph>
                        <Button
                          size="small"
                          icon={<CopyOutlined />}
                          onClick={() => copyContent(item.generated_content)}
                        >
                          复制
                        </Button>
                      </Card>
                    </List.Item>
                  )}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default CopyWriter;
