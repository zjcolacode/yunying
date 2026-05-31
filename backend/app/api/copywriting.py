from fastapi import APIRouter
from sse_starlette.sse import EventSourceResponse
from pydantic import BaseModel
from app.core.llm import llm_client
from app.core.response import success_response
from app.models.database import CopywritingRecord, async_session
from app.prompts.copywriting import TITLE_PROMPT, DESCRIPTION_PROMPT
from sqlalchemy import select
import json

router = APIRouter(prefix="/api/copywriting", tags=["商品文案"])


class CopywritingRequest(BaseModel):
    product_name: str
    category: str
    selling_points: str
    target_audience: str
    price_range: str
    platform: str  # taobao/jd/pdd/douyin
    content_type: str = "all"  # title/description/all


PLATFORM_NAMES = {
    "taobao": "淘宝/天猫",
    "jd": "京东",
    "pdd": "拼多多",
    "douyin": "抖音电商",
}


@router.post("/generate")
async def generate_copy(req: CopywritingRequest):
    """SSE流式生成商品文案"""
    platform_name = PLATFORM_NAMES.get(req.platform, req.platform)

    # 构建prompt
    if req.content_type == "title":
        prompt = TITLE_PROMPT.format(
            platform=platform_name,
            product_name=req.product_name,
            category=req.category,
            selling_points=req.selling_points,
            target_audience=req.target_audience,
            price_range=req.price_range,
        )
    elif req.content_type == "description":
        prompt = DESCRIPTION_PROMPT.format(
            platform=platform_name,
            product_name=req.product_name,
            category=req.category,
            selling_points=req.selling_points,
            target_audience=req.target_audience,
            price_range=req.price_range,
        )
    else:
        # 同时生成标题和描述
        prompt = f"""你是一位资深电商文案专家，请为以下商品生成完整的{platform_name}平台文案。

商品信息：
- 名称：{req.product_name}
- 类目：{req.category}
- 核心卖点：{req.selling_points}
- 目标人群：{req.target_audience}
- 价格区间：{req.price_range}

请按以下格式输出：

## 标题方案（5个）
1. ...
2. ...
3. ...
4. ...
5. ...

## 商品卖点
- ...

## 详情页文案
...(包含开头吸引语、核心卖点分述、使用场景、行动号召)

## A/B测试方案
给出2个不同风格的短描述版本供测试。"""

    messages = [{"role": "user", "content": prompt}]

    async def event_generator():
        full_response = ""
        try:
            async for chunk in llm_client.chat_stream(messages):
                full_response += chunk
                yield {"event": "message", "data": json.dumps({"content": chunk})}

            # 保存到数据库
            async with async_session() as db:
                record = CopywritingRecord(
                    product_name=req.product_name,
                    platform=req.platform,
                    input_data=req.model_dump(),
                    generated_content=full_response,
                )
                db.add(record)
                await db.commit()

            yield {"event": "message", "data": "[DONE]"}
        except Exception as e:
            yield {"event": "error", "data": json.dumps({"error": str(e)})}

    return EventSourceResponse(event_generator())


@router.get("/history")
async def get_history():
    """获取文案生成历史"""
    async with async_session() as db:
        result = await db.execute(
            select(CopywritingRecord)
            .order_by(CopywritingRecord.created_at.desc())
            .limit(50)
        )
        records = result.scalars().all()

    return success_response(
        [
            {
                "id": r.id,
                "product_name": r.product_name,
                "platform": r.platform,
                "generated_content": r.generated_content,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in records
        ]
    )
