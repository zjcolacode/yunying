from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import register_routers
from app.models.database import init_db

app = FastAPI(title="电商运营数字员工", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup() -> None:
    """应用启动时初始化数据库"""
    await init_db()


@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "电商运营数字员工系统运行中"}


# 注册各业务模块路由
register_routers(app)
