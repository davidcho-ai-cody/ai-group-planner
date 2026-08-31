from pydantic import BaseModel, Field, model_validator


class ValidationResult(BaseModel):
    valid: bool = True
    errors: list[str] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)

    @property
    def has_error(self) -> bool:
        return bool(self.errors)

    @model_validator(mode="after")
    def reject_inconsistent_success(self):
        if self.errors:
            self.valid = False
        return self
