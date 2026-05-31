import React, { useState, useCallback } from 'react';
import { Card, Form, Input, Button, Row, Col, Typography, message, Space, Tag } from 'antd';
import { GiftOutlined, ShareAltOutlined, MailOutlined, VideoCameraOutlined, ThunderboltOutlined, CopyOutlined } from '@ant-design/icons';
import StreamText from '@/components/StreamText';
import MarkdownRender from '@/components/MarkdownRender';
import { fetchSSE } from '@/services/sse';

const { TextArea } = Input;
const { Title, Text } = Typography;

// 场景定义
const SCENES = [
  { key: 'promotion', label: '促销活动', icon: <GiftOutlined />, color: '#f5222d', desc: '双11/618等大促文案' },
  { key: 'social_media', label: '社交媒体种草', icon: <ShareAltOutlined />, color: '#722ed1', desc: '小红书/抖音种草内容' },
  { key: 'sms', label: '短信/Push', icon: <MailOutlined />, color: '#13c2c2', desc: '营销短信和App推送' },
  { key: 'live_script', label: '直播话术', icon: <VideoCameraOutlined />, color: '#fa8c16', desc: '直播带货完整脚本' },
];

const Marketing: React.FC = () => {
  const [selectedScene, setSelectedScene] = useState('promotion');
  const [form] = Form.useForm();
  const [generating, setGenerating] = useState(false);
  const [content, setContent] = useState('');
  const [streamDone, setStreamDone] = useState(false);

  const handleGenerate = useCallback(async () => {
    try {
      const values = await form.validateFields();
      setGenerating(true);
      setContent('');
      setStreamDone(false);

      let text = '';
      fetchSSE({
        url: '/api/marketing/generate',
        method: 'POST',
        body: { scene_type: selectedScene, params: values },
        onMessage: (chunk: string) => {
          try {
            const data = JSON.parse(chunk);
            if (data.content) {
              text += data.content;
              setContent(text);
            }
          } catch (_e) {
            void _e;
          }
        },
        onComplete: () => { setGenerating(false); setStreamDone(true); },
        onError: () => { setGenerating(false); message.error('生成失败'); }
      });
    } catch (_e) {
      void _e;
    }
  }, [selectedScene, form]);

  const copyContent = () => {
    navigator.clipboard.writeText(content);
    message.success('已复制');
  };

  // 根据场景渲染不同表单
  const renderForm = () => {
    switch (selectedScene) {
      case 'promotion': return (
        <>
          <Form.Item name="activity_name" label="活动名称" rules={[{required: true, message: '请输入活动名称'}]}><Input placeholder="例如：618年中大促" /></Form.Item>
          <Form.Item name="activity_time" label="活动时间"><Input placeholder="例如：6月1日-6月18日" /></Form.Item>
          <Form.Item name="discount_info" label="优惠力度" rules={[{required: true, message: '请输入优惠力度'}]}><TextArea rows={2} placeholder="例如：全场满300减50，前100名半价" /></Form.Item>
          <Form.Item name="main_products" label="主推商品"><Input placeholder="例如：夏季新款连衣裙、防晒霜套装" /></Form.Item>
          <Form.Item name="target_audience" label="目标人群"><Input placeholder="例如：18-35岁女性用户" /></Form.Item>
        </>
      );
      case 'social_media': return (
        <>
          <Form.Item name="product_name" label="商品名称" rules={[{required: true, message: '请输入商品名称'}]}><Input placeholder="例如：雅诗兰黛小棕瓶精华" /></Form.Item>
          <Form.Item name="features" label="商品特点" rules={[{required: true, message: '请输入商品特点'}]}><TextArea rows={2} placeholder="例如：抗老修复、夜间修护、吸收快" /></Form.Item>
          <Form.Item name="feelings" label="使用感受关键词"><Input placeholder="例如：滋润不油腻、第二天皮肤透亮" /></Form.Item>
          <Form.Item name="platform" label="目标平台"><Input placeholder="例如：小红书" /></Form.Item>
        </>
      );
      case 'sms': return (
        <>
          <Form.Item name="activity_name" label="活动名称" rules={[{required: true, message: '请输入活动名称'}]}><Input placeholder="例如：会员日特惠" /></Form.Item>
          <Form.Item name="discount_info" label="优惠内容" rules={[{required: true, message: '请输入优惠内容'}]}><Input placeholder="例如：全场5折起，叠加满减" /></Form.Item>
          <Form.Item name="target_audience" label="目标人群"><Input placeholder="例如：近30天未下单的老客户" /></Form.Item>
          <Form.Item name="deadline" label="截止时间"><Input placeholder="例如：本周日24:00" /></Form.Item>
        </>
      );
      case 'live_script': return (
        <>
          <Form.Item name="product_name" label="商品名称" rules={[{required: true, message: '请输入商品名称'}]}><Input placeholder="例如：冰丝防晒衣" /></Form.Item>
          <Form.Item name="original_price" label="原价" rules={[{required: true, message: '请输入原价'}]}><Input placeholder="例如：299元" /></Form.Item>
          <Form.Item name="live_price" label="直播价" rules={[{required: true, message: '请输入直播价'}]}><Input placeholder="例如：99元" /></Form.Item>
          <Form.Item name="selling_points" label="核心卖点"><TextArea rows={2} placeholder="例如：UPF50+、冰感面料、轻薄透气" /></Form.Item>
          <Form.Item name="stock" label="库存"><Input placeholder="例如：500件" /></Form.Item>
        </>
      );
      default: return null;
    }
  };

  return (
    <div className="p-4 h-full overflow-y-auto">
      {/* 场景选择 */}
      <Row gutter={16} className="mb-6">
        {SCENES.map(scene => (
          <Col span={6} key={scene.key}>
            <Card
              hoverable
              className={`text-center cursor-pointer transition-all ${selectedScene === scene.key ? 'border-2' : ''}`}
              style={selectedScene === scene.key ? { borderColor: scene.color } : {}}
              onClick={() => { setSelectedScene(scene.key); form.resetFields(); }}
            >
              <div style={{ color: scene.color, fontSize: 32 }}>{scene.icon}</div>
              <Title level={5} className="mt-2 mb-1">{scene.label}</Title>
              <Text type="secondary" className="text-xs">{scene.desc}</Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16}>
        {/* 参数表单 */}
        <Col span={10}>
          <Card title={<Space><Tag color={SCENES.find(s => s.key === selectedScene)?.color}>{SCENES.find(s => s.key === selectedScene)?.label}</Tag>参数配置</Space>}>
            <Form form={form} layout="vertical">
              {renderForm()}
              <Form.Item>
                <Button type="primary" icon={<ThunderboltOutlined />} block size="large" loading={generating} onClick={handleGenerate}>
                  生成营销内容
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        {/* 生成结果 */}
        <Col span={14}>
          <Card title="生成结果" extra={streamDone && content && <Button icon={<CopyOutlined />} onClick={copyContent}>复制</Button>}>
            {content ? (
              streamDone ? <MarkdownRender content={content} /> : <StreamText text={content} done={streamDone} />
            ) : (
              <div className="text-center text-gray-400 py-16">
                <ThunderboltOutlined style={{ fontSize: 48 }} />
                <p className="mt-4">选择场景并填写参数后生成</p>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Marketing;
