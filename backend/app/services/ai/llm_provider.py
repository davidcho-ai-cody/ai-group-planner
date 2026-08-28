import json
from abc import ABC, abstractmethod


class LLMProvider(ABC):
    @abstractmethod
    def generate(self, prompt: str) -> str:
        """Generate a raw response without applying it to application data."""


class MockProvider(LLMProvider):
    DEFAULT_RESPONSE = {
        "proposal_type": "SCHEDULE",
        "summary": "승인 후 추가할 일정 1개를 제안합니다.",
        "operations": [
            {
                "operation_type": "CREATE",
                "target": "SCHEDULE",
                "changes": {
                    "day_no": 1,
                    "category": "TOUR",
                    "title": "AI 추천 일정",
                    "content": "사용자 승인 후 생성됩니다."
                }
            }
        ]
    }

    def __init__(self, response: dict | None = None) -> None:
        self._response = response or self.DEFAULT_RESPONSE

    def generate(self, prompt: str) -> str:
        if not prompt.strip():
            raise ValueError("prompt must not be empty.")

        return json.dumps(self._response, ensure_ascii=False)
