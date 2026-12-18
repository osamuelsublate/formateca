from datetime import datetime

from pydantic import BaseModel

from app.acesso.esquemas import PrimeiraPessoaEntrada


class ConviteCriado(BaseModel):
    """O código aparece só aqui; a tela monta o link /convite/{codigo}."""

    codigo: str
    criado_em: datetime


class ConviteSituacao(BaseModel):
    convidado_por: str


class ContaPeloConviteEntrada(PrimeiraPessoaEntrada):
    """Nome (1 a 80), email válido em minúsculas (até 254) e senha (8 a 128)."""
