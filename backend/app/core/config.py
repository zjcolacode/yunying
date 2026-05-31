from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "电商运营数字员工"
    debug: bool = True
    database_url: str = "sqlite+aiosqlite:///./yunying.db"
    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-3.5-turbo"

    class Config:
        env_file = ".env"


settings = Settings()
