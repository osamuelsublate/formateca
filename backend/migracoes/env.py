"""Aplica as mudanças numeradas de migracoes/versoes/ no banco da Formateca."""

from alembic import context
from sqlmodel import SQLModel

import app.acesso.modelos  # noqa: F401  (registra as tabelas)
import app.formatos.modelos  # noqa: F401
import app.colecao.modelos  # noqa: F401
import app.importacao.modelos  # noqa: F401
import app.mcp.modelos  # noqa: F401
import app.convites.modelos  # noqa: F401
from app.banco import obter_motor

alvo = SQLModel.metadata


def rodar_mudancas() -> None:
    with obter_motor().connect() as conexao:
        context.configure(
            connection=conexao,
            target_metadata=alvo,
            render_as_batch=True,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    raise RuntimeError("A Formateca só aplica mudanças direto no banco (modo online).")

rodar_mudancas()
