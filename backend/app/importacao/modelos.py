from datetime import datetime

from sqlmodel import Field, SQLModel

ID_UNICO = 1


class Instalacao(SQLModel, table=True):
    """Tabela técnica de uma linha só: marca de que a planilha inicial já entrou."""

    __tablename__ = "instalacao"

    id: int = Field(default=ID_UNICO, primary_key=True)
    importacao_inicial_em: datetime | None = None
