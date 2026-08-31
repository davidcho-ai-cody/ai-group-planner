"""Transaction ownership shared by application orchestration and CRUD services."""

from contextlib import contextmanager

from sqlalchemy.orm import Session


class TransactionAlreadyActiveError(RuntimeError):
    pass


class TransactionService:
    _OWNER_KEY = "application_transaction_owner"

    @contextmanager
    def atomic(self, db: Session):
        # Never commit, roll back or silently adopt a caller-owned transaction.
        if db.in_transaction() or db.new or db.dirty or db.deleted:
            raise TransactionAlreadyActiveError(
                "Proposal execution requires a Session without an active transaction."
            )
        db.info[self._OWNER_KEY] = True
        try:
            with db.begin():
                yield
        finally:
            db.info.pop(self._OWNER_KEY, None)

    def finish_write(self, db: Session, instance=None):
        if db.info.get(self._OWNER_KEY):
            # Make generated IDs and changes visible to subsequent operations.
            # Any failure must escape to atomic(), which owns the rollback.
            db.flush()
            if instance is not None:
                db.refresh(instance)
            return
        try:
            db.commit()
            if instance is not None:
                db.refresh(instance)
        except Exception:
            db.rollback()
            raise


transaction_service = TransactionService()
