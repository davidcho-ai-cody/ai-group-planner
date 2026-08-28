import json

from pydantic import ValidationError

from app.schemas.ai_proposal import Proposal


class ProposalParseError(ValueError):
    pass


class PromptParser:
    def parse(self, raw_response: str) -> Proposal:
        if not raw_response or not raw_response.strip():
            raise ProposalParseError("LLM response must not be empty.")

        try:
            payload = json.loads(raw_response)
        except json.JSONDecodeError as exc:
            raise ProposalParseError("LLM response is not valid JSON.") from exc

        if not isinstance(payload, dict):
            raise ProposalParseError("Proposal JSON must be an object.")

        try:
            return Proposal.model_validate(payload)
        except ValidationError as exc:
            raise ProposalParseError("LLM response does not match Proposal schema.") from exc
