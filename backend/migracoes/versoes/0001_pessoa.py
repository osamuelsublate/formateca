"""Tabela pessoa.

Revision ID: 0001
Revises:
"""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "pessoa",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("nome", sa.String(length=80), nullable=False),
        sa.Column("email", sa.String(length=254), nullable=False),
        sa.Column("senha_hash", sa.String(), nullable=False),
        sa.Column("cadastrada_em", sa.DateTime(), nullable=False),
        sa.UniqueConstraint("email", name="uq_pessoa_email"),
    )


def downgrade() -> None:
    op.drop_table("pessoa")
