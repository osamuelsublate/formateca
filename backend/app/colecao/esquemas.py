from datetime import datetime

from pydantic import BaseModel

from app.formatos.esquemas import FormatoSaida


class FormatoNaColecao(FormatoSaida):
    guardado_em: datetime


class ListaColecao(BaseModel):
    total: int
    formatos: list[FormatoNaColecao]
