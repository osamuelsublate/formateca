"""Tabela instalacao (marca de que a planilha inicial já entrou).

Revision ID: 0003
Revises: 0002
"""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    tabela = op.create_table(
        "instalacao",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("importacao_inicial_em", sa.DateTime(), nullable=True),
        sa.CheckConstraint("id = 1", name="ck_instalacao_linha_unica"),
    )
    op.bulk_insert(tabela, [{"id": 1, "importacao_inicial_em": None}])


def downgrade() -> None:
    op.drop_table("instalacao")
