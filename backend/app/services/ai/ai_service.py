import os
from typing import Any

from sqlalchemy.orm import Session

from app.schemas.ai_proposal import Proposal, SchedulePlaygroundResponse
from app.services.ai.llm_provider import LLMProvider, MockProvider
from app.services.ai.openai_provider import OpenAIProvider
from app.services.ai.prompt_builder import PromptBuilder, PromptTemplateError
from app.services.ai.prompt_parser import PromptParser
from app.services.expense_service import expense_service
from app.services.preparation_service import preparation_service
from app.services.schedule_service import schedule_service
from app.services.trip_service import trip_service


class AITripNotFoundError(ValueError):
    pass


class AIPromptBuildError(RuntimeError):
    pass


class AIService:
    def __init__(
        self,
        provider: LLMProvider | None = None,
        prompt_builder: PromptBuilder | None = None,
        prompt_parser: PromptParser | None = None
    ) -> None:
        self._provider = provider
        self._prompt_builder = prompt_builder or PromptBuilder()
        self._prompt_parser = prompt_parser or PromptParser()

    def create_schedule_proposal(
        self,
        db: Session,
        trip_id: int,
        user_request: str
    ) -> Proposal:
        context = self._get_schedule_context(db, trip_id)
        return self.propose_schedule(
            **context,
            user_request=user_request
        )

    def create_schedule_playground_result(
        self,
        db: Session,
        trip_id: int,
        user_request: str,
        use_mock: bool = False,
        prompt_version: str | None = None
    ) -> SchedulePlaygroundResponse:
        context = self._get_schedule_context(db, trip_id)
        prompt = self._build_schedule_prompt(
            **context,
            user_request=user_request,
            prompt_version=prompt_version
        )
        provider = MockProvider() if use_mock else (
            self._provider or self._select_provider()
        )
        raw_response = provider.generate(prompt)
        parsed_proposal = self._prompt_parser.parse(raw_response)

        return SchedulePlaygroundResponse(
            prompt_version=(
                prompt_version or self._prompt_builder.SCHEDULE_PROMPT_VERSION
            ),
            generated_prompt=prompt,
            raw_response=raw_response,
            parsed_proposal=parsed_proposal
        )

    def propose_schedule(
        self,
        *,
        trip: Any,
        schedules: list[Any],
        preparation_items: list[Any],
        expenses: list[Any],
        user_request: str,
        prompt_version: str | None = None
    ) -> Proposal:
        prompt = self._build_schedule_prompt(
            trip=trip,
            schedules=schedules,
            preparation_items=preparation_items,
            expenses=expenses,
            user_request=user_request,
            prompt_version=prompt_version
        )

        provider = self._provider or self._select_provider()
        raw_response = provider.generate(prompt)

        return self._prompt_parser.parse(raw_response)

    def _build_schedule_prompt(
        self,
        *,
        trip: Any,
        schedules: list[Any],
        preparation_items: list[Any],
        expenses: list[Any],
        user_request: str,
        prompt_version: str | None = None
    ) -> str:
        try:
            return self._prompt_builder.build_schedule_prompt(
                trip=trip,
                schedules=schedules,
                preparation_items=preparation_items,
                expenses=expenses,
                user_request=user_request,
                prompt_version=prompt_version
            )
        except (PromptTemplateError, TypeError, ValueError) as exc:
            raise AIPromptBuildError("Failed to build the AI prompt.") from exc

    def _get_schedule_context(
        self,
        db: Session,
        trip_id: int
    ) -> dict[str, Any]:
        trip = trip_service.get_trip(db, trip_id)
        if trip is None:
            raise AITripNotFoundError("Trip not found.")

        return {
            "trip": trip,
            "schedules": schedule_service.get_schedules(db, trip_id),
            "preparation_items": preparation_service.get_items(db, trip_id),
            "expenses": expense_service.get_expenses(db, trip_id)
        }

    def _select_provider(self) -> LLMProvider:
        api_key = os.getenv("OPENAI_API_KEY", "").strip()
        if not api_key:
            return MockProvider()

        model = os.getenv("OPENAI_MODEL", "gpt-5.5")
        return OpenAIProvider(api_key=api_key, model=model)


ai_service = AIService()
