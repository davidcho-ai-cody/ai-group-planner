from datetime import timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.expense import Expense
from app.models.trip import Trip
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseMoveDayRequest,
    ExpenseReorderRequest,
    ExpenseResponse,
    ExpenseUpdate
)


class ExpenseTripNotFoundError(ValueError):
    pass


class ExpenseNotFoundError(ValueError):
    pass


class ExpenseReorderError(ValueError):
    pass


class ExpenseDateRangeError(ValueError):
    pass


class ExpenseService:

    def get_expenses(
        self,
        db: Session,
        trip_id: int
    ):
        self._get_trip_or_raise(db, trip_id)

        return (
            db.query(Expense)
            .filter(Expense.trip_id == trip_id)
            .order_by(
                Expense.expense_date,
                Expense.sort_order,
                Expense.id
            )
            .all()
        )

    def create_expense(
        self,
        db: Session,
        trip_id: int,
        request: ExpenseCreate
    ) -> ExpenseResponse:
        trip = self._get_trip_or_raise(db, trip_id)
        self._validate_expense_date(trip, request.expense_date)

        expense = Expense(
            trip_id=trip_id,
            schedule_id=request.schedule_id,
            title=request.title,
            amount=request.amount,
            payer=request.payer,
            category=request.category.value,
            memo=request.memo,
            expense_date=request.expense_date,
            sort_order=self._get_next_sort_order(
                db,
                trip_id,
                request.expense_date
            )
        )

        db.add(expense)

        try:
            db.commit()
            db.refresh(expense)

        except Exception:
            db.rollback()
            raise

        return ExpenseResponse.model_validate(expense)

    def update_expense(
        self,
        db: Session,
        expense_id: int,
        request: ExpenseUpdate
    ) -> ExpenseResponse:
        expense = self._get_expense_or_raise(db, expense_id)
        trip = self._get_trip_or_raise(db, expense.trip_id)
        self._validate_expense_date(trip, request.expense_date)

        if expense.expense_date != request.expense_date:
            expense.sort_order = self._get_next_sort_order(
                db,
                expense.trip_id,
                request.expense_date
            )

        expense.schedule_id = request.schedule_id
        expense.title = request.title
        expense.amount = request.amount
        expense.payer = request.payer
        expense.category = request.category.value
        expense.memo = request.memo
        expense.expense_date = request.expense_date

        try:
            db.commit()
            db.refresh(expense)

        except Exception:
            db.rollback()
            raise

        return ExpenseResponse.model_validate(expense)

    def delete_expense(
        self,
        db: Session,
        expense_id: int
    ) -> None:
        expense = self._get_expense_or_raise(db, expense_id)

        try:
            db.delete(expense)
            db.commit()

        except Exception:
            db.rollback()
            raise

    def reorder_expenses(
        self,
        db: Session,
        trip_id: int,
        request: ExpenseReorderRequest
    ) -> list[ExpenseResponse]:
        trip = self._get_trip_or_raise(db, trip_id)
        self._validate_expense_date(trip, request.expense_date)

        requested_ids = request.expense_ids

        if len(requested_ids) != len(set(requested_ids)):
            raise ExpenseReorderError(
                "expense_ids must not contain duplicates."
            )

        date_expenses = (
            db.query(Expense)
            .filter(
                Expense.trip_id == trip_id,
                Expense.expense_date == request.expense_date
            )
            .all()
        )
        expenses_by_id = {
            expense.id: expense
            for expense in date_expenses
        }

        if any(expense_id not in expenses_by_id for expense_id in requested_ids):
            raise ExpenseReorderError(
                "Every expense must belong to the requested trip and date."
            )

        if set(requested_ids) != set(expenses_by_id):
            raise ExpenseReorderError(
                "expense_ids must include every expense for the date."
            )

        ordered_expenses = [
            expenses_by_id[expense_id]
            for expense_id in requested_ids
        ]

        try:
            for sort_order, expense in enumerate(ordered_expenses, start=1):
                expense.sort_order = sort_order

            db.commit()

        except Exception:
            db.rollback()
            raise

        return [
            ExpenseResponse.model_validate(expense)
            for expense in ordered_expenses
        ]

    def duplicate_expense(
        self,
        db: Session,
        expense_id: int
    ) -> ExpenseResponse:
        source = self._get_expense_or_raise(db, expense_id)
        self._get_trip_or_raise(db, source.trip_id)

        title_suffix = " (복사본)"
        duplicate = Expense(
            trip_id=source.trip_id,
            schedule_id=source.schedule_id,
            title=f"{source.title[:100 - len(title_suffix)]}{title_suffix}",
            amount=source.amount,
            payer=source.payer,
            category=source.category,
            memo=source.memo,
            expense_date=source.expense_date,
            sort_order=self._get_next_sort_order(
                db,
                source.trip_id,
                source.expense_date
            )
        )
        db.add(duplicate)

        try:
            db.commit()
            db.refresh(duplicate)

        except Exception:
            db.rollback()
            raise

        return ExpenseResponse.model_validate(duplicate)

    def move_expense_day(
        self,
        db: Session,
        expense_id: int,
        request: ExpenseMoveDayRequest
    ) -> ExpenseResponse:
        expense = self._get_expense_or_raise(db, expense_id)
        trip = self._get_trip_or_raise(db, expense.trip_id)
        target_date = self._get_trip_date_for_day(trip, request.day_no)

        if expense.expense_date == target_date:
            return ExpenseResponse.model_validate(expense)

        expense.expense_date = target_date
        expense.sort_order = self._get_next_sort_order(
            db,
            expense.trip_id,
            target_date
        )

        try:
            db.commit()
            db.refresh(expense)

        except Exception:
            db.rollback()
            raise

        return ExpenseResponse.model_validate(expense)

    def _get_trip_or_raise(
        self,
        db: Session,
        trip_id: int
    ) -> Trip:
        trip = (
            db.query(Trip)
            .filter(Trip.id == trip_id)
            .first()
        )

        if not trip:
            raise ExpenseTripNotFoundError("Trip not found.")

        return trip

    def _get_expense_or_raise(
        self,
        db: Session,
        expense_id: int
    ) -> Expense:
        expense = (
            db.query(Expense)
            .filter(Expense.id == expense_id)
            .first()
        )

        if not expense:
            raise ExpenseNotFoundError("Expense not found.")

        return expense

    def _get_next_sort_order(
        self,
        db: Session,
        trip_id: int,
        expense_date
    ) -> int:
        max_sort_order = (
            db.query(func.max(Expense.sort_order))
            .filter(
                Expense.trip_id == trip_id,
                Expense.expense_date == expense_date
            )
            .scalar()
        )

        return (max_sort_order or 0) + 1

    def _validate_expense_date(
        self,
        trip: Trip,
        expense_date
    ) -> None:
        if (
            trip.start_date and
            expense_date < trip.start_date
        ):
            raise ExpenseDateRangeError(
                "Expense date must be on or after trip start date."
            )

        if (
            trip.end_date and
            expense_date > trip.end_date
        ):
            raise ExpenseDateRangeError(
                "Expense date must be on or before trip end date."
            )

    def _get_trip_date_for_day(
        self,
        trip: Trip,
        day_no: int
    ):
        if not trip.start_date or not trip.end_date:
            raise ExpenseDateRangeError(
                "Trip dates are required to move an expense."
            )

        total_days = (trip.end_date - trip.start_date).days + 1

        if day_no < 1 or day_no > total_days:
            raise ExpenseDateRangeError(
                "day_no is outside the trip date range."
            )

        return trip.start_date + timedelta(days=day_no - 1)


expense_service = ExpenseService()
