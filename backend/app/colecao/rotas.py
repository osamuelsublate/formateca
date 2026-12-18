from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from sqlmodel import Session

from app.banco import obter_sessao
from app.colecao import regras
from app.colecao.esquemas import ListaColecao
from app.seguranca import PessoaAtual

rotas = APIRouter(prefix="/api/colecao", tags=["colecao"])

SessaoBanco = Annotated[Session, Depends(obter_sessao)]


@rotas.get("", response_model=ListaColecao)
def listar_colecao(pessoa: PessoaAtual, sessao: SessaoBanco) -> ListaColecao:
    return regras.listar(sessao, pessoa)


@rotas.put("/{formato_id}", status_code=status.HTTP_204_NO_CONTENT)
def guardar_na_colecao(formato_id: int, pessoa: PessoaAtual, sessao: SessaoBanco) -> Response:
    regras.guardar(sessao, pessoa, formato_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@rotas.delete("/{formato_id}", status_code=status.HTTP_204_NO_CONTENT)
def tirar_da_colecao(formato_id: int, pessoa: PessoaAtual, sessao: SessaoBanco) -> Response:
    regras.tirar(sessao, pessoa, formato_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
