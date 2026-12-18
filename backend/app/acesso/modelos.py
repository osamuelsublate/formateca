from datetime import datetime

from sqlmodel import Field, SQLModel


class Pessoa(SQLModel, table=True):
    __tablename__ = "pessoa"

    id: int | None = Field(default=None, primary_key=True)
    nome: str = Field(max_length=80)
    email: str = Field(max_length=254, unique=True)
    senha_hash: str
    cadastrada_em: datetime
