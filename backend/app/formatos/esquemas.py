from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, StringConstraints

Facilidade = Literal["facil", "media", "dificil"]


class FormatoEntrada(BaseModel):
    model_config = ConfigDict(extra="forbid")

    link: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2048)]
    nome: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
    facilidade: Facilidade


class ConferirLinkEntrada(BaseModel):
    model_config = ConfigDict(extra="forbid")

    link: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2048)]
    formato_em_edicao_id: int | None = None


class PessoaResumo(BaseModel):
    id: int
    nome: str


class FormatoSaida(BaseModel):
    id: int
    nome: str
    facilidade: Facilidade
    link: str
    incorporacao: str
    mandado_por: PessoaResumo
    mandado_em: datetime
    editado_em: datetime | None
    na_minha_colecao: bool = False


class FormatoResumo(BaseModel):
    id: int
    nome: str


class ConferirLinkSaida(BaseModel):
    link_normalizado: str
    repetido: FormatoResumo | None


class ListaFormatos(BaseModel):
    total: int
    formatos: list[FormatoSaida]
