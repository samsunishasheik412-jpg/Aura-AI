import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    openrouter_api_key: str
    openrouter_model: str
    openrouter_base_url: str
    app_url: str
    request_timeout_seconds: float

    @property
    def is_configured(self) -> bool:
        key = self.openrouter_api_key.strip()
        return bool(key) and key != "your_api_key"


def get_settings() -> Settings:
    return Settings(
        openrouter_api_key=os.getenv("OPENROUTER_API_KEY", "").strip(),
        openrouter_model=os.getenv(
            "OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct"
        ).strip()
        or "meta-llama/llama-3.3-70b-instruct",
        openrouter_base_url="https://openrouter.ai/api/v1/chat/completions",
        app_url=os.getenv("APP_URL", "http://localhost:8000").strip(),
        request_timeout_seconds=45.0,
    )
