from fastapi import FastAPI
from app.api import chat, copywriting, marketing, reviews, dashboard


def register_routers(app: FastAPI) -> None:
    """统一注册各业务模块路由"""
    app.include_router(chat.router)
    app.include_router(copywriting.router)
    app.include_router(marketing.router)
    app.include_router(reviews.router)
    app.include_router(dashboard.router)


__all__ = ["register_routers"]
