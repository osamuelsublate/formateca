from datetime import datetime

from sqlmodel import Field, SQLModel


class ItemColecao(SQLModel, table=True):
    """Um formato guardado na coleção de uma pessoa. O par pessoa e formato é único."""

    __tablename__ = "item_colecao"

    pessoa_id: int = Field(foreign_key="pessoa.id", primary_key=True)
    formato_id: int = Field(foreign_key="formato.id", primary_key=True, ondelete="CASCADE")
    guardado_em: datetime
