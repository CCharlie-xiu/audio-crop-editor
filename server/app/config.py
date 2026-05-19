from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    openai_api_key: str = ""
    upload_dir: str = "uploads"
    output_dir: str = "output"
    max_file_size_mb: int = 200
    max_duration_minutes: int = 120
    task_ttl_minutes: int = 30

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
