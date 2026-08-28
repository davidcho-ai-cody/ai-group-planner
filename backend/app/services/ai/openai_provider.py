from typing import Any

from app.schemas.ai_proposal import Proposal
from app.services.ai.llm_provider import LLMProvider


class OpenAIProviderConfigurationError(RuntimeError):
    pass


class OpenAIProviderError(RuntimeError):
    pass


class OpenAIProvider(LLMProvider):
    def __init__(
        self,
        api_key: str,
        model: str = "gpt-5.5",
        client: Any | None = None
    ) -> None:
        if not api_key.strip():
            raise OpenAIProviderConfigurationError(
                "OPENAI_API_KEY must not be empty."
            )

        self._model = model.strip() or "gpt-5.5"
        self._client = client or self._create_client(api_key)

    def generate(self, prompt: str) -> str:
        if not prompt.strip():
            raise ValueError("prompt must not be empty.")

        try:
            response = self._client.responses.create(
                model=self._model,
                input=prompt,
                text={
                    "format": {
                        "type": "json_schema",
                        "name": "schedule_proposal",
                        "strict": False,
                        "schema": Proposal.model_json_schema()
                    }
                }
            )
        except Exception as exc:
            raise OpenAIProviderError("OpenAI request failed.") from exc

        output_text = getattr(response, "output_text", None)
        if not output_text or not output_text.strip():
            raise OpenAIProviderError("OpenAI returned an empty response.")

        return output_text

    def _create_client(self, api_key: str) -> Any:
        try:
            from openai import OpenAI
        except ImportError as exc:
            raise OpenAIProviderConfigurationError(
                "The OpenAI Python SDK is not installed."
            ) from exc

        return OpenAI(api_key=api_key)
