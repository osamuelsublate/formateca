"""Tabela formato.

Revision ID: 0002
Revises: 0001
"""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "formato",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("codigo_instagram", sa.String(length=64), nullable=False),
        sa.Column("tipo_link", sa.String(length=8), nullable=False),
        sa.Column("link", sa.String(length=200), nullable=False),
        sa.Column("nome", sa.String(length=150), nullable=False),
        sa.Column("facilidade", sa.String(length=8), nullable=False),
        sa.Column("mandado_por_id", sa.Integer(), sa.ForeignKey("pessoa.id", name="fk_formato_pessoa"), nullable=False),
        sa.Column("mandado_em", sa.DateTime(), nullable=False),
        sa.Column("editado_em", sa.DateTime(), nullable=True),
        sa.UniqueConstraint("codigo_instagram", name="uq_formato_codigo_instagram"),
        sa.CheckConstraint("tipo_link IN ('p', 'reel')", name="ck_formato_tipo_link"),
        sa.CheckConstraint("facilidade IN ('facil', 'media', 'dificil')", name="ck_formato_facilidade"),
    )
    op.create_index("ix_formato_mandado_em", "formato", ["mandado_em"])


def downgrade() -> None:
    op.drop_index("ix_formato_mandado_em", table_name="formato")
    op.drop_table("formato")
