from datetime import datetime

from sqlmodel import Field, SQLModel


class TokenMcp(SQLModel, table=True):
    """Token pessoal de acesso ao MCP. Guarda só o hash: o token aparece uma vez, ao ser criado."""

    __tablename__ = "token_mcp"

    id: int | None = Field(default=None, primary_key=True)
    pessoa_id: int = Field(foreign_key="pessoa.id", unique=True)  # um token por pessoa
    token_hash: str = Field(max_length=64, unique=True)
    criado_em: datetime
    ultimo_uso_em: datetime | None = None
