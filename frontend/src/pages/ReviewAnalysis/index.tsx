import React, { useState } from 'react';
import {
  Card,
  Input,
  Button,
  Row,
  Col,
  Typography,
  Tag,
  Progress,
  Table,
  Space,
  message,
  Empty,
  List,
} from 'antd';
import {
  BarChartOutlined,
  SmileOutlined,
  MehOutlined,
  FrownOutlined,
  BulbOutlined,
  WarningOutlined,
  StarOutlined,
} from '@ant-design/icons';
import request from '@/services/request';

const { TextArea } = Input;
const { Title, Text, Paragraph } = Typography;

const ReviewAnalysis: React.FC = () => {
  const [productName, setProductName] = useState('');
  const [reviewsText, setReviewsText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!productName.trim()) {
      message.warning('请输入商品名称');
      return;
    }
    if (!reviewsText.trim()) {
      message.warning('请输入评价内容');
      return;
    }

    const reviews = reviewsText.split('\n').filter((r) => r.trim());
    if (reviews.length === 0) {
      message.warning('请输入至少一条评价');
      return;
    }

    setLoading(true);
    try {
      const res: any = await request.post('/reviews/analyze', {
        product_name: productName,
        reviews,
      });
      setResult(res.data);
    } catch {
      message.error('分析失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 情感分布可视化
  const renderSentiment = () => {
    if (!result?.sentiment_distribution) return null;
    const { positive, neutral, negative } = result.sentiment_distribution;
    const total = positive + neutral + negative || 1;
    return (
      <Card title="情感分布" className="mb-4">
        <Row gutter={24}>
          <Col span={8}>
            <div className="text-center">
              <SmileOutlined style={{ fontSize: 32, color: '#52c41a' }} />
              <div className="mt-2">
                <Text strong style={{ color: '#52c41a' }}>
                  {positive}
                </Text>{' '}
                条正面
              </div>
              <Progress
                percent={Math.round((positive / total) * 100)}
                strokeColor="#52c41a"
                showInfo={false}
              />
            </div>
          </Col>
          <Col span={8}>
            <div className="text-center">
              <MehOutlined style={{ fontSize: 32, color: '#faad14' }} />
              <div className="mt-2">
                <Text strong style={{ color: '#faad14' }}>
                  {neutral}
                </Text>{' '}
                条中性
              </div>
              <Progress
                percent={Math.round((neutral / total) * 100)}
                strokeColor="#faad14"
                showInfo={false}
              />
            </div>
          </Col>
          <Col span={8}>
            <div className="text-center">
              <FrownOutlined style={{ fontSize: 32, color: '#ff4d4f' }} />
              <div className="mt-2">
                <Text strong style={{ color: '#ff4d4f' }}>
                  {negative}
                </Text>{' '}
                条负面
              </div>
              <Progress
                percent={Math.round((negative / total) * 100)}
                strokeColor="#ff4d4f"
                showInfo={false}
              />
            </div>
          </Col>
        </Row>
      </Card>
    );
  };

  return (
    <div className="p-4 h-full overflow-y-auto">
      {/* 输入区 */}
      <Card className="mb-4">
        <Row gutter={16}>
          <Col span={6}>
            <Input
              placeholder="商品名称"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              size="large"
            />
          </Col>
          <Col span={14}>
            <TextArea
              rows={4}
              placeholder={'请粘贴客户评价，每行一条\n例如：\n质量很好，穿着很舒服，下次还买\n尺码偏大，建议买小一号\n物流太慢了，等了一周才到'}
              value={reviewsText}
              onChange={(e) => setReviewsText(e.target.value)}
            />
          </Col>
          <Col span={4}>
            <Button
              type="primary"
              icon={<BarChartOutlined />}
              size="large"
              block
              loading={loading}
              onClick={handleAnalyze}
              style={{ height: '100%' }}
            >
              开始分析
            </Button>
          </Col>
        </Row>
        <div className="mt-2">
          <Text type="secondary">
            已输入 {reviewsText.split('\n').filter((r) => r.trim()).length} 条评价
          </Text>
        </div>
      </Card>

      {/* 结果区 */}
      {result && (
        <>
          {/* 总结 */}
          <Card className="mb-4">
            <Title level={4}>📊 分析总结</Title>
            <Paragraph>{result.summary}</Paragraph>
          </Card>

          {renderSentiment()}

          {/* 关键词 */}
          {result.keywords?.length > 0 && (
            <Card title="🔑 高频关键词" className="mb-4">
              <Space wrap>
                {result.keywords.map((kw: string, i: number) => (
                  <Tag key={i} color="blue" style={{ fontSize: 14, padding: '4px 12px' }}>
                    {kw}
                  </Tag>
                ))}
              </Space>
            </Card>
          )}

          {/* 亮点与痛点 */}
          <Row gutter={16} className="mb-4">
            <Col span={12}>
              <Card
                title={
                  <span>
                    <StarOutlined style={{ color: '#52c41a' }} /> 好评亮点
                  </span>
                }
              >
                <List
                  dataSource={result.highlights || []}
                  renderItem={(item: string) => (
                    <List.Item>
                      <Text>{item}</Text>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card
                title={
                  <span>
                    <WarningOutlined style={{ color: '#ff4d4f' }} /> 用户痛点
                  </span>
                }
              >
                <List
                  dataSource={result.pain_points || []}
                  renderItem={(item: string) => (
                    <List.Item>
                      <Text>{item}</Text>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          </Row>

          {/* 改进建议 */}
          {result.suggestions?.length > 0 && (
            <Card
              title={
                <span>
                  <BulbOutlined style={{ color: '#faad14' }} /> 改进建议
                </span>
              }
              className="mb-4"
            >
              <List
                dataSource={result.suggestions}
                renderItem={(item: string, index: number) => (
                  <List.Item>
                    <Text>
                      {index + 1}. {item}
                    </Text>
                  </List.Item>
                )}
              />
            </Card>
          )}

          {/* 差评回复建议 */}
          {result.sample_replies?.length > 0 && (
            <Card title="💬 差评回复建议" className="mb-4">
              <Table
                dataSource={result.sample_replies.map((r: any, i: number) => ({
                  ...r,
                  key: i,
                }))}
                columns={[
                  { title: '差评内容', dataIndex: 'review', width: '40%' },
                  { title: '建议回复', dataIndex: 'reply', width: '60%' },
                ]}
                pagination={false}
                size="small"
              />
            </Card>
          )}
        </>
      )}

      {!result && !loading && <Empty description="输入评价后点击分析" className="mt-16" />}
    </div>
  );
};

export default ReviewAnalysis;
