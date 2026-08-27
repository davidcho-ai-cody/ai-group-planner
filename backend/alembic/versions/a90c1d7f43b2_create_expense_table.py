"""create expense table

Revision ID: a90c1d7f43b2
Revises: e84f29c1a6d3
Create Date: 2026-08-27

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a90c1d7f43b2"
down_revision: Union[str, Sequence[str], None] = "e84f29c1a6d3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "expense",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("trip_id", sa.Integer(), nullable=False),
        sa.Column("schedule_id", sa.Integer(), nullable=True),
        sa.Column("title", sa.String(length=100), nullable=False),
        sa.Column("amount", sa.Numeric(12, 2), nullable=False),
        sa.Column("payer", sa.String(length=50), nullable=False),
        sa.Column("category", sa.String(length=30), nullable=False),
        sa.Column("memo", sa.Text(), nullable=True),
        sa.Column("expense_date", sa.Date(), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(),
            server_default=sa.text("(CURRENT_TIMESTAMP)"),
            nullable=False
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(),
            server_default=sa.text("(CURRENT_TIMESTAMP)"),
            nullable=False
        ),
        sa.ForeignKeyConstraint(["schedule_id"], ["schedule.id"]),
        sa.ForeignKeyConstraint(["trip_id"], ["trip.id"]),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        "ix_expense_id",
        "expense",
        ["id"],
        unique=False
    )
    op.create_index(
        "ix_expense_trip_date_sort_order",
        "expense",
        ["trip_id", "expense_date", "sort_order"],
        unique=False
    )


def downgrade() -> None:
    op.drop_index(
        "ix_expense_trip_date_sort_order",
        table_name="expense"
    )
    op.drop_index(
        "ix_expense_id",
        table_name="expense"
    )
    op.drop_table("expense")
