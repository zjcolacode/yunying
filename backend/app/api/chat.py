from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sse_starlette.sse import EventSourceResponse
from pydantic import BaseModel
from app.models.database import ChatHistory, get_db, async_session
from app.core.llm import llm_client
from app.core.response import success_response
from app.prompts.customer_service import SYSTEM_PROMPT
import json
import uuid

router = APIRouter(prefix="/api/chat", tags=["智能客服"])


class ChatRequest(BaseModel):
    session_id: str | None = None
    message: str


@router.post("/send")
async def send_message(req: ChatRequest):
    """SSE流式对话接口"""
    session_id = req.session_id or str(uuid.uuid4())

    # 获取历史消息
    async with async_session() as db:
        result = await db.execute(
            select(ChatHistory)
            .where(ChatHistory.session_id == session_id)
            .order_by(ChatHistory.created_at.desc())
            .limit(20)
        )
        history = result.scalars().all()
        history.reverse()

    # 构建消息列表
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for h in history:
        messages.append({"role": h.role, "content": h.content})
    messages.append({"role": "user", "content": req.message})

    # 保存用户消息
    async with async_session() as db:
        db.add(ChatHistory(session_id=session_id, role="user", content=req.message))
        await db.commit()

    # 流式生成回复
    async def event_generator():
        full_response = ""
        try:
            async for chunk in llm_client.chat_stream(messages):
                full_response += chunk
                yield {
                    "event": "message",
                    "data": json.dumps(
                        {"content": chunk, "session_id": session_id}
                    ),
                }

            # 保存AI回复
            async with async_session() as db:
                db.add(
                    ChatHistory(
                        session_id=session_id,
                        role="assistant",
                        content=full_response,
                    )
                )
                await db.commit()

            yield {"event": "message", "data": "[DONE]"}
        except Exception as e:
            yield {"event": "error", "data": json.dumps({"error": str(e)})}

    return EventSourceResponse(event_generator())


@router.get("/history/{session_id}")
async def get_history(session_id: str):
    """获取对话历史"""
    async with async_session() as db:
        result = await db.execute(
            select(ChatHistory)
            .where(ChatHistory.session_id == session_id)
            .order_by(ChatHistory.created_at)
        )
        messages = result.scalars().all()

    return success_response(
        [
            {
                "role": m.role,
                "content": m.content,
                "timestamp": m.created_at.isoformat() if m.created_at else None,
            }
            for m in messages
        ]
    )


@router.get("/sessions")
async def get_sessions():
    """获取所有会话列表"""
    async with async_session() as db:
        # 获取每个session的最后一条消息时间
        result = await db.execute(
            select(
                ChatHistory.session_id,
                func.max(ChatHistory.created_at).label("last_time"),
            )
            .group_by(ChatHistory.session_id)
            .order_by(func.max(ChatHistory.created_at).desc())
        )
        sessions = result.all()

    session_list = []
    for s in sessions:
        async with async_session() as db:
            # 获取第一条用户消息作为标题
            first_msg = await db.execute(
                select(ChatHistory)
                .where(
                    ChatHistory.session_id == s.session_id,
                    ChatHistory.role == "user",
                )
                .order_by(ChatHistory.created_at)
                .limit(1)
            )
            msg = first_msg.scalar_one_or_none()
            title = msg.content[:30] if msg else "新会话"

        session_list.append(
            {
                "session_id": s.session_id,
                "title": title,
                "last_time": s.last_time.isoformat() if s.last_time else None,
            }
        )

    return success_response(session_list)


@router.post("/new-session")
async def new_session():
    """创建新会话"""
    return success_response({"session_id": str(uuid.uuid4())})
