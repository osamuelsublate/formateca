from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from sqlmodel import Session

from app.banco import obter_sessao
from app.formatos import regras
from app.formatos.esquemas import (
    ConferirLinkEntrada,
    ConferirLinkSaida,
    FormatoEntrada,
    FormatoSaida,
    ListaFormatos,
)
from app.seguranca import PessoaAtual

rotas = APIRouter(prefix="/api/formatos", tags=["formatos"])

SessaoBanco = Annotated[Session, Depends(obter_sessao)]


@rotas.get("", response_model=ListaFormatos)
def listar_formatos(pessoa: PessoaAtual, sessao: SessaoBanco) -> ListaFormatos:
    return regras.listar(sessao, pessoa)


@rotas.post("", response_model=FormatoSaida, status_code=status.HTTP_201_CREATED)
def mandar_formato(entrada: FormatoEntrada, pessoa: PessoaAtual, sessao: SessaoBanco) -> FormatoSaida:
    return regras.mandar(sessao, entrada, pessoa)


@rotas.post("/conferir-link", response_model=ConferirLinkSaida)
def conferir_link(entrada: ConferirLinkEntrada, _pessoa: PessoaAtual, sessao: SessaoBanco) -> ConferirLinkSaida:
    return regras.conferir_link(sessao, entrada)


@rotas.get("/{formato_id}", response_model=FormatoSaida)
def ver_formato(formato_id: int, pessoa: PessoaAtual, sessao: SessaoBanco) -> FormatoSaida:
    return regras.obter(sessao, formato_id, pessoa)


@rotas.put("/{formato_id}", response_model=FormatoSaida)
def editar_formato(
    formato_id: int, entrada: FormatoEntrada, pessoa: PessoaAtual, sessao: SessaoBanco
) -> FormatoSaida:
    return regras.editar(sessao, formato_id, entrada, pessoa)


@rotas.delete("/{formato_id}", status_code=status.HTTP_204_NO_CONTENT)
def apagar_formato(formato_id: int, _pessoa: PessoaAtual, sessao: SessaoBanco) -> Response:
    regras.apagar(sessao, formato_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
