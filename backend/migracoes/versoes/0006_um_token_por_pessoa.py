"""Um token do MCP por pessoa (pedido da pessoa: "só pode criar um único token por usuário").

Se alguém tiver mais de um, fica só o mais novo antes da regra entrar.

Revision ID: 0006
Revises: 0005
"""

from alembic import op

revision = "0006"
down_revision = "0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        DELETE FROM token_mcp
        WHERE id NOT IN (SELECT MAX(id) FROM token_mcp GROUP BY pessoa_id)
        """
    )
    with op.batch_alter_table("token_mcp") as tabela:
        tabela.create_unique_constraint("uq_token_mcp_pessoa", ["pessoa_id"])


def downgrade() -> None:
    with op.batch_alter_table("token_mcp") as tabela:
        tabela.drop_constraint("uq_token_mcp_pessoa", type_="unique")
