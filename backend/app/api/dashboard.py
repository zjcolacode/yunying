from fastapi import APIRouter
from sse_starlette.sse import EventSourceResponse
from app.core.llm import llm_client
from app.core.response import success_response
from app.prompts.dashboard import DATA_ANALYSIS_PROMPT
import json
import random
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/dashboard", tags=["数据看板"])


def generate_mock_data():
    """生成模拟电商运营数据"""
    today = datetime.now()

    # 最近7天数据
    daily_data = []
    for i in range(6, -1, -1):
        date = today - timedelta(days=i)
        daily_data.append({
            "date": date.strftime("%m-%d"),
            "gmv": round(random.uniform(50000, 150000), 2),
            "orders": random.randint(200, 800),
            "uv": random.randint(5000, 20000),
            "pv": random.randint(15000, 60000),
            "conversion_rate": round(random.uniform(2.5, 6.5), 2),
            "avg_order_value": round(random.uniform(80, 250), 2),
        })

    # 今日核心指标
    today_data = daily_data[-1]
    yesterday_data = daily_data[-2]

    overview = {
        "gmv": {"value": today_data["gmv"], "change": round((today_data["gmv"] - yesterday_data["gmv"]) / yesterday_data["gmv"] * 100, 1)},
        "orders": {"value": today_data["orders"], "change": round((today_data["orders"] - yesterday_data["orders"]) / yesterday_data["orders"] * 100, 1)},
        "uv": {"value": today_data["uv"], "change": round((today_data["uv"] - yesterday_data["uv"]) / yesterday_data["uv"] * 100, 1)},
        "conversion_rate": {"value": today_data["conversion_rate"], "change": round(today_data["conversion_rate"] - yesterday_data["conversion_rate"], 2)},
        "avg_order_value": {"value": today_data["avg_order_value"], "change": round((today_data["avg_order_value"] - yesterday_data["avg_order_value"]) / yesterday_data["avg_order_value"] * 100, 1)},
        "pv": {"value": today_data["pv"], "change": round((today_data["pv"] - yesterday_data["pv"]) / yesterday_data["pv"] * 100, 1)},
    }

    # 类目销售分布
    categories = [
        {"name": "服装鞋包", "value": random.randint(20000, 50000)},
        {"name": "数码电器", "value": random.randint(15000, 40000)},
        {"name": "美妆护肤", "value": random.randint(10000, 35000)},
        {"name": "食品饮料", "value": random.randint(8000, 25000)},
        {"name": "家居家装", "value": random.randint(5000, 20000)},
        {"name": "其他", "value": random.randint(3000, 15000)},
    ]

    # 流量来源
    traffic_sources = [
        {"name": "搜索流量", "value": random.randint(3000, 8000)},
        {"name": "推荐流量", "value": random.randint(2000, 6000)},
        {"name": "直通车", "value": random.randint(1000, 4000)},
        {"name": "直播", "value": random.randint(800, 3000)},
        {"name": "社交分享", "value": random.randint(500, 2000)},
    ]

    return {
        "overview": overview,
        "daily_data": daily_data,
        "categories": categories,
        "traffic_sources": traffic_sources
    }


@router.get("/overview")
async def get_overview():
    """获取看板概览数据"""
    data = generate_mock_data()
    return success_response(data)


@router.get("/chart/{chart_type}")
async def get_chart_data(chart_type: str):
    """获取特定图表数据"""
    data = generate_mock_data()
    if chart_type == "trend":
        return success_response(data["daily_data"])
    elif chart_type == "category":
        return success_response(data["categories"])
    elif chart_type == "traffic":
        return success_response(data["traffic_sources"])
    else:
        return success_response(data)


@router.post("/ai-insight")
async def get_ai_insight():
    """AI智能分析数据"""
    data = generate_mock_data()

    # 构建数据摘要给AI分析
    overview = data["overview"]
    data_summary = f"""
今日核心数据：
- GMV（成交额）：¥{overview['gmv']['value']:,.2f}，较昨日{'增长' if overview['gmv']['change'] > 0 else '下降'}{abs(overview['gmv']['change'])}%
- 订单数：{overview['orders']['value']}单，较昨日{'增长' if overview['orders']['change'] > 0 else '下降'}{abs(overview['orders']['change'])}%
- UV（访客数）：{overview['uv']['value']}，较昨日{'增长' if overview['uv']['change'] > 0 else '下降'}{abs(overview['uv']['change'])}%
- 转化率：{overview['conversion_rate']['value']}%，较昨日{'提升' if overview['conversion_rate']['change'] > 0 else '下降'}{abs(overview['conversion_rate']['change'])}个百分点
- 客单价：¥{overview['avg_order_value']['value']:.2f}，较昨日{'增长' if overview['avg_order_value']['change'] > 0 else '下降'}{abs(overview['avg_order_value']['change'])}%

近7天GMV趋势：{', '.join([f"{d['date']}:¥{d['gmv']:,.0f}" for d in data['daily_data']])}

类目销售分布：{', '.join([f"{c['name']}:¥{c['value']:,}" for c in data['categories']])}

流量来源：{', '.join([f"{s['name']}:{s['value']}" for s in data['traffic_sources']])}
"""

    prompt = DATA_ANALYSIS_PROMPT.format(data_summary=data_summary)
    messages = [{"role": "user", "content": prompt}]

    async def event_generator():
        try:
            async for chunk in llm_client.chat_stream(messages):
                yield {"event": "message", "data": json.dumps({"content": chunk})}
            yield {"event": "message", "data": "[DONE]"}
        except Exception as e:
            yield {"event": "error", "data": json.dumps({"error": str(e)})}

    return EventSourceResponse(event_generator())
