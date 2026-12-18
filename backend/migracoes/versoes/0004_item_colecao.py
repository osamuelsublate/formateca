"""Tabela item_colecao (coleção de cada pessoa).

Revision ID: 0004
Revises: 0003
"""

import sqlalchemy as sa
from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "item_colecao",
        sa.Column("pessoa_id", sa.Integer(), sa.ForeignKey("pessoa.id", name="fk_item_colecao_pessoa"), nullable=False),
        sa.Column(
            "formato_id",
            sa.Integer(),
            # Regra de spec/telas.md: quando um formato é apagado, ele sai também da coleção de todo mundo.
            sa.ForeignKey("formato.id", name="fk_item_colecao_formato", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("guardado_em", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("pessoa_id", "formato_id", name="pk_item_colecao"),
    )
    op.create_index("ix_item_colecao_pessoa_guardado_em", "item_colecao", ["pessoa_id", "guardado_em"])


def downgrade() -> None:
    op.drop_index("ix_item_colecao_pessoa_guardado_em", table_name="item_colecao")
    op.drop_table("item_colecao")
