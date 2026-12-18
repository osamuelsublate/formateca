from datetime import datetime

from sqlmodel import Field, SQLModel


class Convite(SQLModel, table=True):
    """Link de convite de uso único (spec/dados.md). Guarda só o hash do código: o link aparece uma vez."""

    __tablename__ = "convite"

    id: int | None = Field(default=None, primary_key=True)
    codigo_hash: str = Field(max_length=64, unique=True)
    criado_por_id: int = Field(foreign_key="pessoa.id")
    criado_em: datetime
    usado_em: datetime | None = None
    pessoa_criada_id: int | None = Field(default=None, foreign_key="pessoa.id")
