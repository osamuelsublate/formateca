"""Tabela token_mcp (tokens pessoais de acesso ao MCP).

Revision ID: 0005
Revises: 0004
"""

import sqlalchemy as sa
from alembic import op

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "token_mcp",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("pessoa_id", sa.Integer(), sa.ForeignKey("pessoa.id", name="fk_token_mcp_pessoa"), nullable=False),
        sa.Column("token_hash", sa.String(length=64), nullable=False),
        sa.Column("criado_em", sa.DateTime(), nullable=False),
        sa.Column("ultimo_uso_em", sa.DateTime(), nullable=True),
        sa.UniqueConstraint("token_hash", name="uq_token_mcp_hash"),
    )


def downgrade() -> None:
    op.drop_table("token_mcp")
