from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    status
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseMoveDayRequest,
    ExpenseReorderRequest,
    ExpenseResponse,
    ExpenseUpdate
)
from app.services.expense_service import (
    ExpenseDateRangeError,
    ExpenseNotFoundError,
    ExpenseReorderError,
    ExpenseTripNotFoundError,
    expense_service
)

router = APIRouter(tags=["Expense"])


@router.post(
    "/expenses/{expense_id}/duplicate",
    response_model=ExpenseResponse
)
def duplicate_expense(
    expense_id: int,
    db: Session = Depends(get_db)
):
    try:
        return expense_service.duplicate_expense(db, expense_id)

    except ExpenseNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error

    except ExpenseTripNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.put(
    "/expenses/{expense_id}/move-day",
    response_model=ExpenseResponse
)
def move_expense_day(
    expense_id: int,
    request: ExpenseMoveDayRequest,
    db: Session = Depends(get_db)
):
    try:
        return expense_service.move_expense_day(
            db,
            expense_id,
            request
        )

    except ExpenseNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error

    except ExpenseTripNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error

    except ExpenseDateRangeError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.put(
    "/trips/{trip_id}/expenses/reorder",
    response_model=list[ExpenseResponse]
)
def reorder_expenses(
    trip_id: int,
    request: ExpenseReorderRequest,
    db: Session = Depends(get_db)
):
    try:
        return expense_service.reorder_expenses(
            db,
            trip_id,
            request
        )

    except ExpenseTripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except ExpenseDateRangeError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except ExpenseReorderError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error


@router.get(
    "/trips/{trip_id}/expenses",
    response_model=list[ExpenseResponse]
)
def get_expenses(
    trip_id: int,
    db: Session = Depends(get_db)
):
    try:
        return expense_service.get_expenses(db, trip_id)

    except ExpenseTripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error


@router.post(
    "/trips/{trip_id}/expenses",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_expense(
    trip_id: int,
    request: ExpenseCreate,
    db: Session = Depends(get_db)
):
    try:
        return expense_service.create_expense(
            db,
            trip_id,
            request
        )

    except ExpenseTripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except ExpenseDateRangeError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error


@router.put(
    "/expenses/{expense_id}",
    response_model=ExpenseResponse
)
def update_expense(
    expense_id: int,
    request: ExpenseUpdate,
    db: Session = Depends(get_db)
):
    try:
        return expense_service.update_expense(
            db,
            expense_id,
            request
        )

    except ExpenseNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except ExpenseDateRangeError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error


@router.delete(
    "/expenses/{expense_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response
)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db)
):
    try:
        expense_service.delete_expense(db, expense_id)

    except ExpenseNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    return Response(status_code=status.HTTP_204_NO_CONTENT)
