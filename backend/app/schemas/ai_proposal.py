from enum import Enum
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ProposalType(str, Enum):
    SCHEDULE = "SCHEDULE"
    PREPARATION = "PREPARATION"
    EXPENSE = "EXPENSE"
    MIXED = "MIXED"


class ProposalTarget(str, Enum):
    SCHEDULE = "SCHEDULE"
    PREPARATION = "PREPARATION"
    EXPENSE = "EXPENSE"


class OperationType(str, Enum):
    CREATE = "CREATE"
    UPDATE = "UPDATE"
    DELETE = "DELETE"
    MOVE_DAY = "MOVE_DAY"
    DUPLICATE = "DUPLICATE"
    CHECK = "CHECK"
    UNCHECK = "UNCHECK"


class ProposalOperation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    operation_type: OperationType
    target: ProposalTarget
    changes: dict[str, Any] = Field(default_factory=dict)


class Proposal(BaseModel):
    model_config = ConfigDict(extra="forbid")

    proposal_type: ProposalType
    summary: str = Field(min_length=1, max_length=500)
    operations: list[ProposalOperation] = Field(min_length=1)


class ScheduleProposalRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    trip_id: int = Field(gt=0)
    user_request: str = Field(min_length=1, max_length=2000)


class SchedulePlaygroundRequest(ScheduleProposalRequest):
    use_mock: bool = False
    prompt_version: str = Field(
        default="schedule_v2.md",
        pattern=r"^schedule_v[12]\.md$"
    )


class SchedulePlaygroundResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    prompt_version: str
    generated_prompt: str
    raw_response: str
    parsed_proposal: Proposal
