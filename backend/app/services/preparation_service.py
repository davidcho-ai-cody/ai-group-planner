from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.preparation_item import PreparationItem
from app.models.trip import Trip
from app.schemas.preparation_item import (
    PreparationCheckedUpdate,
    PreparationItemCreate,
    PreparationItemResponse,
    PreparationItemUpdate,
    PreparationReorderRequest,
    PreparationType
)


class PreparationTripNotFoundError(ValueError):
    pass


class PreparationItemNotFoundError(ValueError):
    pass


class PreparationReorderError(ValueError):
    pass


class PreparationService:

    def get_items(
        self,
        db: Session,
        trip_id: int
    ):
        self._get_trip_or_raise(db, trip_id)

        return (
            db.query(PreparationItem)
            .filter(PreparationItem.trip_id == trip_id)
            .order_by(
                PreparationItem.type,
                PreparationItem.sort_order,
                PreparationItem.id
            )
            .all()
        )

    def create_item(
        self,
        db: Session,
        trip_id: int,
        request: PreparationItemCreate
    ) -> PreparationItemResponse:
        self._get_trip_or_raise(db, trip_id)

        item = PreparationItem(
            trip_id=trip_id,
            type=request.type.value,
            title=request.title,
            description=request.description,
            checked=False,
            sort_order=self._get_next_sort_order(
                db,
                trip_id,
                request.type
            )
        )

        db.add(item)

        try:
            db.commit()
            db.refresh(item)

        except Exception:
            db.rollback()
            raise

        return PreparationItemResponse.model_validate(item)

    def update_item(
        self,
        db: Session,
        item_id: int,
        request: PreparationItemUpdate
    ) -> PreparationItemResponse:
        item = self._get_item_or_raise(db, item_id)
        requested_type = request.type.value

        if item.type != requested_type:
            item.sort_order = self._get_next_sort_order(
                db,
                item.trip_id,
                request.type
            )
            item.type = requested_type

        item.title = request.title
        item.description = request.description

        try:
            db.commit()
            db.refresh(item)

        except Exception:
            db.rollback()
            raise

        return PreparationItemResponse.model_validate(item)

    def update_checked(
        self,
        db: Session,
        item_id: int,
        request: PreparationCheckedUpdate
    ) -> PreparationItemResponse:
        item = self._get_item_or_raise(db, item_id)

        item.checked = request.checked

        try:
            db.commit()
            db.refresh(item)

        except Exception:
            db.rollback()
            raise

        return PreparationItemResponse.model_validate(item)

    def delete_item(
        self,
        db: Session,
        item_id: int
    ) -> None:
        item = self._get_item_or_raise(db, item_id)

        try:
            db.delete(item)
            db.commit()

        except Exception:
            db.rollback()
            raise

    def reorder_items(
        self,
        db: Session,
        trip_id: int,
        request: PreparationReorderRequest
    ) -> list[PreparationItemResponse]:
        self._get_trip_or_raise(db, trip_id)

        requested_ids = request.item_ids

        if len(requested_ids) != len(set(requested_ids)):
            raise PreparationReorderError(
                "item_ids must not contain duplicates."
            )

        type_items = (
            db.query(PreparationItem)
            .filter(
                PreparationItem.trip_id == trip_id,
                PreparationItem.type == request.type.value
            )
            .all()
        )
        items_by_id = {
            item.id: item
            for item in type_items
        }

        if any(item_id not in items_by_id for item_id in requested_ids):
            raise PreparationReorderError(
                "Every item must belong to the requested trip and type."
            )

        if set(requested_ids) != set(items_by_id):
            raise PreparationReorderError(
                "item_ids must include every item for the type."
            )

        ordered_items = [
            items_by_id[item_id]
            for item_id in requested_ids
        ]

        try:
            for sort_order, item in enumerate(ordered_items, start=1):
                item.sort_order = sort_order

            db.commit()

        except Exception:
            db.rollback()
            raise

        return [
            PreparationItemResponse.model_validate(item)
            for item in ordered_items
        ]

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
            raise PreparationTripNotFoundError("Trip not found.")

        return trip

    def _get_item_or_raise(
        self,
        db: Session,
        item_id: int
    ) -> PreparationItem:
        item = (
            db.query(PreparationItem)
            .filter(PreparationItem.id == item_id)
            .first()
        )

        if not item:
            raise PreparationItemNotFoundError(
                "Preparation item not found."
            )

        return item

    def _get_next_sort_order(
        self,
        db: Session,
        trip_id: int,
        item_type: PreparationType
    ) -> int:
        max_sort_order = (
            db.query(func.max(PreparationItem.sort_order))
            .filter(
                PreparationItem.trip_id == trip_id,
                PreparationItem.type == item_type.value
            )
            .scalar()
        )

        return (max_sort_order or 0) + 1


preparation_service = PreparationService()
