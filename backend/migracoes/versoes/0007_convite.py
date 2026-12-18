"""Tabela convite (link de convite de uso único).

Revision ID: 0007
Revises: 0006
"""

import sqlalchemy as sa
from alembic import op

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "convite",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("codigo_hash", sa.String(length=64), nullable=False),
        sa.Column("criado_por_id", sa.Integer(), sa.ForeignKey("pessoa.id", name="fk_convite_criado_por"), nullable=False),
        sa.Column("criado_em", sa.DateTime(), nullable=False),
        sa.Column("usado_em", sa.DateTime(), nullable=True),
        sa.Column("pessoa_criada_id", sa.Integer(), sa.ForeignKey("pessoa.id", name="fk_convite_pessoa_criada"), nullable=True),
        sa.UniqueConstraint("codigo_hash", name="uq_convite_codigo_hash"),
    )


def downgrade() -> None:
    op.drop_table("convite")
