from pydantic import BaseModel, Field

from app.schemas.ai_proposal import OperationType


class ExecutedOperation(BaseModel):
    index: int = Field(ge=1)
    operation_type: OperationType
    schedule_id: int


class ExecutionResult(BaseModel):
    success: bool
    # Only committed operations are reported; rollback returns an empty list.
    executed_operations: list[ExecutedOperation] = Field(default_factory=list)
    # One-based operation index; null denotes transaction setup/commit failure.
    failed_operation: int | None = None
    warnings: list[str] = Field(default_factory=list)
    error: str | None = None
