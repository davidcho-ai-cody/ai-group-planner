"""create preparation item table

Revision ID: e84f29c1a6d3
Revises: b7180acdf95f
Create Date: 2026-08-27

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "e84f29c1a6d3"
down_revision: Union[str, Sequence[str], None] = "b7180acdf95f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "preparation_item",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("trip_id", sa.Integer(), nullable=False),
        sa.Column("type", sa.String(length=30), nullable=False),
        sa.Column("title", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column(
            "checked",
            sa.Boolean(),
            server_default=sa.text("0"),
            nullable=False
        ),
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
        sa.ForeignKeyConstraint(["trip_id"], ["trip.id"]),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        "ix_preparation_item_id",
        "preparation_item",
        ["id"],
        unique=False
    )
    op.create_index(
        "ix_preparation_item_trip_type_sort_order",
        "preparation_item",
        ["trip_id", "type", "sort_order"],
        unique=False
    )


def downgrade() -> None:
    op.drop_index(
        "ix_preparation_item_trip_type_sort_order",
        table_name="preparation_item"
    )
    op.drop_index(
        "ix_preparation_item_id",
        table_name="preparation_item"
    )
    op.drop_table("preparation_item")
