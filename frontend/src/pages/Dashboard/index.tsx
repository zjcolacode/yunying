import { useState, useEffect, useCallback } from 'react';
import { Card, Row, Col, Statistic, Button, Typography, Space } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, RobotOutlined, ReloadOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import StreamText from '@/components/StreamText';
import MarkdownRender from '@/components/MarkdownRender';
import LoadingState from '@/components/LoadingState';
import { fetchSSE } from '@/services/sse';
import request from '@/services/request';

const { Text } = Typography;

interface MetricItem {
  value: number;
  change: number;
}

interface DailyItem {
  date: string;
  gmv: number;
  orders: number;
}

interface CategoryItem {
  name: string;
  value: number;
}

interface DashboardData {
  overview: Record<string, MetricItem>;
  daily_data: DailyItem[];
  categories: CategoryItem[];
  traffic_sources: CategoryItem[];
}

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [aiInsight, setAiInsight] = useState('');
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightDone, setInsightDone] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res: { data: DashboardData } = await request.get('/dashboard/overview');
      setData(res.data);
    } catch (_) {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  // AI洞察
  const loadAiInsight = useCallback(() => {
    setInsightLoading(true);
    setAiInsight('');
    setInsightDone(false);
    let text = '';
    fetchSSE({
      url: '/api/dashboard/ai-insight',
      method: 'POST',
      body: {},
      onMessage: (chunk) => {
        try {
          const d = JSON.parse(chunk);
          if (d.content) {
            text += d.content;
            setAiInsight(text);
          }
        } catch (_) {
          // ignore parse errors
        }
      },
      onComplete: () => { setInsightLoading(false); setInsightDone(true); },
      onError: () => { setInsightLoading(false); },
    });
  }, []);

  if (loading) {
    return <LoadingState loading={true} tip="加载数据中..." minHeight={400} />;
  }

  if (!data) return null;

  const { overview, daily_data, categories, traffic_sources } = data;

  // 指标卡片配置
  const metrics = [
    { title: 'GMV（成交额）', key: 'gmv', prefix: '¥', suffix: '', precision: 0 },
    { title: '订单数', key: 'orders', prefix: '', suffix: '单', precision: 0 },
    { title: 'UV（访客）', key: 'uv', prefix: '', suffix: '', precision: 0 },
    { title: 'PV（浏览量）', key: 'pv', prefix: '', suffix: '', precision: 0 },
    { title: '转化率', key: 'conversion_rate', prefix: '', suffix: '%', precision: 2 },
    { title: '客单价', key: 'avg_order_value', prefix: '¥', suffix: '', precision: 2 },
  ];

  // 折线图配置（GMV + 订单趋势）
  const trendOption = {
    tooltip: { trigger: 'axis' as const },
    legend: { data: ['GMV', '订单数'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category' as const, data: daily_data.map((d) => d.date) },
    yAxis: [
      { type: 'value' as const, name: 'GMV(元)', position: 'left' as const },
      { type: 'value' as const, name: '订单数', position: 'right' as const },
    ],
    series: [
      {
        name: 'GMV', type: 'line', smooth: true,
        data: daily_data.map((d) => d.gmv),
        yAxisIndex: 0,
        areaStyle: { opacity: 0.1 },
      },
      {
        name: '订单数', type: 'line', smooth: true,
        data: daily_data.map((d) => d.orders),
        yAxisIndex: 1,
      },
    ],
  };

  // 饼图配置（类目分布）
  const categoryOption = {
    tooltip: { trigger: 'item' as const, formatter: '{b}: ¥{c} ({d}%)' },
    legend: { orient: 'vertical' as const, right: 10, top: 'center' },
    series: [{
      type: 'pie', radius: ['40%', '70%'],
      data: categories.map((c) => ({ name: c.name, value: c.value })),
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } },
    }],
  };

  // 柱状图配置（流量来源）
  const trafficOption = {
    tooltip: { trigger: 'axis' as const },
    xAxis: { type: 'category' as const, data: traffic_sources.map((s) => s.name), axisLabel: { rotate: 15 } },
    yAxis: { type: 'value' as const, name: '访客数' },
    series: [{
      type: 'bar',
      data: traffic_sources.map((s) => s.value),
      itemStyle: { borderRadius: [4, 4, 0, 0] },
    }],
  };

  return (
    <div className="p-4 h-full overflow-y-auto">
      {/* 核心指标卡片 */}
      <Row gutter={[16, 16]} className="mb-4">
        {metrics.map((m) => {
          const item = overview[m.key];
          const isUp = item.change > 0;
          return (
            <Col span={4} key={m.key}>
              <Card size="small">
                <Statistic
                  title={m.title}
                  value={item.value}
                  precision={m.precision}
                  prefix={m.prefix || undefined}
                  suffix={m.suffix || undefined}
                />
                <div className="mt-1">
                  <Text style={{ color: isUp ? '#f5222d' : '#52c41a', fontSize: 12 }}>
                    {isUp ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                    {' '}{Math.abs(item.change)}{m.key === 'conversion_rate' ? 'pp' : '%'}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 12, marginLeft: 4 }}>较昨日</Text>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* 图表行1：趋势 + 类目 */}
      <Row gutter={16} className="mb-4">
        <Col span={14}>
          <Card title="近7天趋势">
            <ReactECharts option={trendOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col span={10}>
          <Card title="类目销售分布">
            <ReactECharts option={categoryOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      {/* 图表行2：流量来源 + AI洞察 */}
      <Row gutter={16}>
        <Col span={10}>
          <Card title="流量来源">
            <ReactECharts option={trafficOption} style={{ height: 280 }} />
          </Card>
        </Col>
        <Col span={14}>
          <Card
            title={<Space><RobotOutlined /> AI 智能洞察</Space>}
            extra={
              <Button
                icon={<ReloadOutlined />}
                onClick={loadAiInsight}
                loading={insightLoading}
              >
                {aiInsight ? '重新分析' : '开始分析'}
              </Button>
            }
          >
            <div style={{ minHeight: 280, maxHeight: 280, overflowY: 'auto' }}>
              {aiInsight ? (
                insightDone
                  ? <MarkdownRender content={aiInsight} />
                  : <StreamText text={aiInsight} done={insightDone} />
              ) : (
                <div className="text-center text-gray-400 py-16">
                  <RobotOutlined style={{ fontSize: 48 }} />
                  <p className="mt-4">点击"开始分析"获取AI数据洞察</p>
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
