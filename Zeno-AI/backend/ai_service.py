from typing import Any
import httpx
from config import get_settings
from prompts import ZENO_SYSTEM_PROMPT


class AIServiceError(Exception):
    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


async def call_openrouter(
    messages: list[dict[str, str]],
    temperature: float = 0.5,
    max_tokens: int = 1800,
) -> dict[str, str]:
    settings = get_settings()

    if not settings.is_configured:
        raise AIServiceError(
            "OpenRouter API key is not configured. Please set OPENROUTER_API_KEY in your .env file.",
            status_code=503,
        )

    payload: dict[str, Any] = {
        "model": settings.openrouter_model,
        "messages": [{"role": "system", "content": ZENO_SYSTEM_PROMPT}, *messages],
        "temperature": temperature,
        "max_tokens": max_tokens,
    }

    headers = {
        "Authorization": f"Bearer {settings.openrouter_api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": settings.app_url,
        "X-Title": "AURA AI - Student Learning Assistant",
    }

    try:
        async with httpx.AsyncClient(timeout=settings.request_timeout_seconds) as client:
            response = await client.post(
                settings.openrouter_base_url, json=payload, headers=headers
            )
    except httpx.TimeoutException as exc:
        raise AIServiceError(
            "The AI model took too long to respond. Please try again.", status_code=504
        ) from exc
    except httpx.RequestError as exc:
        raise AIServiceError(
            "Unable to reach OpenRouter API. Please check your network connection.",
            status_code=502,
        ) from exc

    if response.status_code != 200:
        upstream_msg = ""
        try:
            err_body = response.json()
            upstream_msg = err_body.get("error", {}).get("message", "")
        except ValueError:
            upstream_msg = ""

        if response.status_code in (401, 403):
            raise AIServiceError(
                "OpenRouter authentication failed. Please check OPENROUTER_API_KEY.",
                status_code=401,
            )
        if response.status_code == 402:
            raise AIServiceError(
                "OpenRouter account credits are insufficient for this model.",
                status_code=402,
            )
        if response.status_code == 429:
            raise AIServiceError(
                "Rate limit reached. Please wait a moment and try again.",
                status_code=429,
            )

        detail = (
            f"OpenRouter request failed: {upstream_msg}"
            if upstream_msg
            else f"OpenRouter returned status {response.status_code}."
        )
        status = response.status_code if 400 <= response.status_code < 600 else 502
        raise AIServiceError(detail, status_code=status)

    data = response.json()
    choices = data.get("choices") or []
    content = (
        choices[0].get("message", {}).get("content", "").strip() if choices else ""
    )

    if not content:
        raise AIServiceError(
            "OpenRouter returned an empty response. Please try rephrasing your question.",
            status_code=502,
        )

    return {
        "content": content,
        "model": str(data.get("model") or settings.openrouter_model),
    }
