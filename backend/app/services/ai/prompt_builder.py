import json
from datetime import date, datetime
from pathlib import Path
from typing import Any

from pydantic import BaseModel


class PromptTemplateError(ValueError):
    pass


class PromptBuilder:
    _PROMPT_DIRECTORY = Path(__file__).resolve().parents[2] / "prompts"
    SCHEDULE_PROMPT_VERSIONS = {
        "schedule_v1.md": "schedule_v1.md",
        "schedule_v2.md": "schedule_v2.md"
    }
    SCHEDULE_PROMPT_VERSION = "schedule_v2.md"

    def build_schedule_prompt(
        self,
        *,
        trip: Any,
        schedules: list[Any],
        preparation_items: list[Any],
        expenses: list[Any],
        user_request: str,
        prompt_version: str | None = None
    ) -> str:
        request = user_request.strip()
        if not request:
            raise ValueError("user_request must not be empty.")

        context = {
            "trip": self._serialize(trip),
            "schedules": self._serialize(schedules),
            "preparation_items": self._serialize(preparation_items),
            "expenses": self._serialize(expenses)
        }
        template_name = prompt_version or self.SCHEDULE_PROMPT_VERSION
        if template_name not in self.SCHEDULE_PROMPT_VERSIONS:
            raise PromptTemplateError(
                f"Unsupported Schedule prompt version: {template_name}"
            )

        template = self._read_template(
            self.SCHEDULE_PROMPT_VERSIONS[template_name]
        )

        return (
            template
            .replace("{{CONTEXT_JSON}}", json.dumps(context, ensure_ascii=False))
            .replace("{{USER_REQUEST}}", request)
        )

    def _read_template(self, filename: str) -> str:
        path = self._PROMPT_DIRECTORY / filename
        try:
            template = path.read_text(encoding="utf-8")
        except OSError as exc:
            raise PromptTemplateError(f"Unable to read prompt template: {filename}") from exc

        if "{{CONTEXT_JSON}}" not in template or "{{USER_REQUEST}}" not in template:
            raise PromptTemplateError(f"Prompt template has missing placeholders: {filename}")

        return template

    def _serialize(self, value: Any) -> Any:
        if value is None or isinstance(value, (str, int, float, bool)):
            return value
        if isinstance(value, (date, datetime)):
            return value.isoformat()
        if isinstance(value, BaseModel):
            return value.model_dump(mode="json")
        if isinstance(value, dict):
            return {key: self._serialize(item) for key, item in value.items()}
        if isinstance(value, (list, tuple)):
            return [self._serialize(item) for item in value]
        if hasattr(value, "__table__"):
            return {
                column.name: self._serialize(getattr(value, column.name))
                for column in value.__table__.columns
            }

        raise TypeError(f"Unsupported prompt context type: {type(value).__name__}")
