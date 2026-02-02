from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Logs Dashboard"
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/logs_db"

    class Config:
        env_file = ".env"

settings = Settings()
