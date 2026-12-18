from datetime import datetime

from sqlmodel import Field, SQLModel


class Formato(SQLModel, table=True):
    __tablename__ = "formato"

    id: int | None = Field(default=None, primary_key=True)
    codigo_instagram: str = Field(max_length=64, unique=True)
    tipo_link: str = Field(max_length=8)  # "p" ou "reel"
    link: str = Field(max_length=200)  # endereço normalizado
    nome: str = Field(max_length=150)
    facilidade: str = Field(max_length=8)  # "facil", "media" ou "dificil"
    mandado_por_id: int = Field(foreign_key="pessoa.id")
    mandado_em: datetime
    editado_em: datetime | None = None
