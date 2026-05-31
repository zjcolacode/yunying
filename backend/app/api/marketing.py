from fastapi import APIRouter
from sse_starlette.sse import EventSourceResponse
from pydantic import BaseModel
from app.core.llm import llm_client
from app.core.response import success_response
from app.models.database import MarketingRecord, async_session
from app.prompts.marketing import PROMOTION_PROMPT, SOCIAL_MEDIA_PROMPT, LIVE_SCRIPT_PROMPT
from sqlalchemy import select
import json

router = APIRouter(prefix="/api/marketing", tags=["营销内容"])


class MarketingRequest(BaseModel):
    scene_type: str  # promotion/social_media/sms/live_script
    params: dict


SCENE_NAMES = {
    "promotion": "促销活动",
    "social_media": "社交媒体种草",
    "sms": "短信/Push推送",
    "live_script": "直播话术"
}


@router.post("/generate")
async def generate_marketing(req: MarketingRequest):
    """SSE流式生成营销内容"""

    # 根据场景构建prompt
    if req.scene_type == "promotion":
        prompt = PROMOTION_PROMPT.format(**req.params)
    elif req.scene_type == "social_media":
        prompt = SOCIAL_MEDIA_PROMPT.format(**req.params)
    elif req.scene_type == "live_script":
        prompt = LIVE_SCRIPT_PROMPT.format(**req.params)
    elif req.scene_type == "sms":
        prompt = f"""你是一位电商营销专家，请为以下活动生成短信/Push推送文案。

活动信息：
- 活动名称：{req.params.get('activity_name', '')}
- 优惠内容：{req.params.get('discount_info', '')}
- 目标人群：{req.params.get('target_audience', '')}
- 截止时间：{req.params.get('deadline', '')}

要求：
1. 生成5条不同风格的短信文案（每条70字以内）
2. 包含紧迫感、优惠力度、行动引导
3. 结尾加退订提示"回T退订"
4. 另外生成3条App Push文案（标题10字以内+内容30字以内）"""
    else:
        prompt = f"请为以下营销需求生成内容：{json.dumps(req.params, ensure_ascii=False)}"

    messages = [{"role": "user", "content": prompt}]

    async def event_generator():
        full_response = ""
        try:
            async for chunk in llm_client.chat_stream(messages):
                full_response += chunk
                yield {"event": "message", "data": json.dumps({"content": chunk})}

            # 保存记录
            async with async_session() as db:
                record = MarketingRecord(
                    scene_type=req.scene_type,
                    input_data=req.params,
                    generated_content=full_response
                )
                db.add(record)
                await db.commit()

            yield {"event": "message", "data": "[DONE]"}
        except Exception as e:
            yield {"event": "error", "data": json.dumps({"error": str(e)})}

    return EventSourceResponse(event_generator())


@router.get("/history")
async def get_history():
    """获取营销内容生成历史"""
    async with async_session() as db:
        result = await db.execute(
            select(MarketingRecord)
            .order_by(MarketingRecord.created_at.desc())
            .limit(50)
        )
        records = result.scalars().all()

    return success_response([{
        "id": r.id,
        "scene_type": r.scene_type,
        "scene_name": SCENE_NAMES.get(r.scene_type, r.scene_type),
        "input_data": r.input_data,
        "generated_content": r.generated_content,
        "created_at": r.created_at.isoformat() if r.created_at else None
    } for r in records])
