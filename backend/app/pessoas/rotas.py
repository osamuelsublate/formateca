from typing import Annotated

from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.acesso.esquemas import PessoaSaida
from app.banco import obter_sessao
from app.pessoas import regras
from app.seguranca import PessoaAtual

rotas = APIRouter(prefix="/api/pessoas", tags=["pessoas"])

SessaoBanco = Annotated[Session, Depends(obter_sessao)]


@rotas.get("", response_model=list[PessoaSaida])
def listar_pessoas(_pessoa: PessoaAtual, sessao: SessaoBanco) -> list[PessoaSaida]:
    return regras.listar(sessao)


# Não há mais cadastro com senha inicial: pessoas novas entram por link de convite (app/convites).
