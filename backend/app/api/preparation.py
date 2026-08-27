from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    status
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.preparation_item import (
    PreparationCheckedUpdate,
    PreparationItemCreate,
    PreparationItemResponse,
    PreparationItemUpdate,
    PreparationReorderRequest
)
from app.services.preparation_service import (
    PreparationItemNotFoundError,
    PreparationReorderError,
    PreparationTripNotFoundError,
    preparation_service
)

router = APIRouter(tags=["Preparation"])


@router.put(
    "/trips/{trip_id}/preparation-items/reorder",
    response_model=list[PreparationItemResponse]
)
def reorder_preparation_items(
    trip_id: int,
    request: PreparationReorderRequest,
    db: Session = Depends(get_db)
):
    try:
        return preparation_service.reorder_items(
            db,
            trip_id,
            request
        )

    except PreparationTripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except PreparationReorderError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error


@router.get(
    "/trips/{trip_id}/preparation-items",
    response_model=list[PreparationItemResponse]
)
def get_preparation_items(
    trip_id: int,
    db: Session = Depends(get_db)
):
    try:
        return preparation_service.get_items(db, trip_id)

    except PreparationTripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error


@router.post(
    "/trips/{trip_id}/preparation-items",
    response_model=PreparationItemResponse,
    status_code=status.HTTP_201_CREATED
)
def create_preparation_item(
    trip_id: int,
    request: PreparationItemCreate,
    db: Session = Depends(get_db)
):
    try:
        return preparation_service.create_item(
            db,
            trip_id,
            request
        )

    except PreparationTripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error


@router.put(
    "/preparation-items/{item_id}",
    response_model=PreparationItemResponse
)
def update_preparation_item(
    item_id: int,
    request: PreparationItemUpdate,
    db: Session = Depends(get_db)
):
    try:
        return preparation_service.update_item(
            db,
            item_id,
            request
        )

    except PreparationItemNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error


@router.put(
    "/preparation-items/{item_id}/checked",
    response_model=PreparationItemResponse
)
def update_preparation_checked(
    item_id: int,
    request: PreparationCheckedUpdate,
    db: Session = Depends(get_db)
):
    try:
        return preparation_service.update_checked(
            db,
            item_id,
            request
        )

    except PreparationItemNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error


@router.delete(
    "/preparation-items/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response
)
def delete_preparation_item(
    item_id: int,
    db: Session = Depends(get_db)
):
    try:
        preparation_service.delete_item(db, item_id)

    except PreparationItemNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    return Response(status_code=status.HTTP_204_NO_CONTENT)
