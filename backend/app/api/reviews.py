from fastapi import APIRouter
from pydantic import BaseModel
from app.core.llm import llm_client
from app.core.response import success_response, error_response
from app.models.database import ReviewAnalysis as ReviewAnalysisModel, async_session
from app.prompts.review_analysis import ANALYSIS_PROMPT
from sqlalchemy import select
import json

router = APIRouter(prefix="/api/reviews", tags=["评价分析"])


class ReviewRequest(BaseModel):
    product_name: str
    reviews: list[str]  # 评价列表


@router.post("/analyze")
async def analyze_reviews(req: ReviewRequest):
    """分析客户评价"""
    if not req.reviews:
        return error_response("请提供至少一条评价", 400)

    # 构建评价文本
    reviews_text = "\n".join([f"{i+1}. {review}" for i, review in enumerate(req.reviews)])
    prompt = ANALYSIS_PROMPT.format(reviews=reviews_text)

    messages = [{"role": "user", "content": prompt}]

    try:
        # 非流式调用，获取完整JSON结果
        response = await llm_client.chat(messages, temperature=0.3)

        # 尝试解析JSON
        try:
            # 清理可能的markdown代码块标记
            clean_response = response.strip()
            if clean_response.startswith("```json"):
                clean_response = clean_response[7:]
            if clean_response.startswith("```"):
                clean_response = clean_response[3:]
            if clean_response.endswith("```"):
                clean_response = clean_response[:-3]

            analysis_result = json.loads(clean_response.strip())
        except json.JSONDecodeError:
            # 如果JSON解析失败，包装为文本结果
            analysis_result = {
                "summary": "分析完成",
                "raw_analysis": response,
                "sentiment_distribution": {"positive": 0, "neutral": 0, "negative": 0},
                "keywords": [],
                "pain_points": [],
                "highlights": [],
                "suggestions": [],
                "sample_replies": [],
            }

        # 保存到数据库
        async with async_session() as db:
            record = ReviewAnalysisModel(
                product_name=req.product_name,
                review_count=len(req.reviews),
                analysis_result=analysis_result,
            )
            db.add(record)
            await db.commit()

        return success_response(analysis_result)
    except Exception as e:
        return error_response(f"分析失败: {str(e)}")


@router.get("/history")
async def get_history():
    """获取分析历史"""
    async with async_session() as db:
        result = await db.execute(
            select(ReviewAnalysisModel)
            .order_by(ReviewAnalysisModel.created_at.desc())
            .limit(20)
        )
        records = result.scalars().all()

    return success_response(
        [
            {
                "id": r.id,
                "product_name": r.product_name,
                "review_count": r.review_count,
                "analysis_result": r.analysis_result,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in records
        ]
    )
