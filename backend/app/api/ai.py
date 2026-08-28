from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.ai_proposal import (
    Proposal,
    SchedulePlaygroundRequest,
    SchedulePlaygroundResponse,
    ScheduleProposalRequest
)
from app.services.ai.ai_service import (
    AIPromptBuildError,
    AITripNotFoundError,
    ai_service
)
from app.services.ai.openai_provider import (
    OpenAIProviderConfigurationError,
    OpenAIProviderError
)
from app.services.ai.prompt_parser import ProposalParseError


router = APIRouter(prefix="/ai", tags=["AI"])


@router.post(
    "/schedule/proposal",
    response_model=Proposal,
    status_code=status.HTTP_200_OK
)
def create_schedule_proposal(
    request: ScheduleProposalRequest,
    db: Session = Depends(get_db)
) -> Proposal:
    try:
        return ai_service.create_schedule_proposal(
            db,
            request.trip_id,
            request.user_request
        )
    except AITripNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except AIPromptBuildError as exc:
        raise HTTPException(
            status_code=500,
            detail="Failed to build the AI prompt."
        ) from exc
    except OpenAIProviderConfigurationError as exc:
        raise HTTPException(
            status_code=500,
            detail="AI provider is not configured correctly."
        ) from exc
    except OpenAIProviderError as exc:
        raise HTTPException(
            status_code=502,
            detail="AI provider request failed."
        ) from exc
    except ProposalParseError as exc:
        raise HTTPException(
            status_code=502,
            detail="AI provider returned an invalid proposal."
        ) from exc


@router.post(
    "/playground/schedule",
    response_model=SchedulePlaygroundResponse,
    status_code=status.HTTP_200_OK
)
def create_schedule_playground_result(
    request: SchedulePlaygroundRequest,
    db: Session = Depends(get_db)
) -> SchedulePlaygroundResponse:
    try:
        return ai_service.create_schedule_playground_result(
            db,
            request.trip_id,
            request.user_request,
            request.use_mock,
            request.prompt_version
        )
    except AITripNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except AIPromptBuildError as exc:
        raise HTTPException(
            status_code=500,
            detail="Failed to build the AI prompt."
        ) from exc
    except OpenAIProviderConfigurationError as exc:
        raise HTTPException(
            status_code=500,
            detail="AI provider is not configured correctly."
        ) from exc
    except OpenAIProviderError as exc:
        raise HTTPException(
            status_code=502,
            detail="AI provider request failed."
        ) from exc
    except ProposalParseError as exc:
        raise HTTPException(
            status_code=502,
            detail="AI provider returned an invalid proposal."
        ) from exc
