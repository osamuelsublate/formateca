import time
from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response, status
from sqlmodel import Session

from app.acesso import regras
from app.acesso.esquemas import EntrarEntrada, InicioSaida, PessoaSaida, PrimeiraPessoaEntrada
from app.banco import obter_sessao
from app.seguranca import PessoaAtual, apagar_cookie, gravar_cookie

rotas = APIRouter(prefix="/api", tags=["acesso"])

SessaoBanco = Annotated[Session, Depends(obter_sessao)]

UM_DIA_EM_SEGUNDOS = 24 * 60 * 60


@rotas.get("/inicio", response_model=InicioSaida)
def inicio(sessao: SessaoBanco) -> InicioSaida:
    return InicioSaida(precisa_primeiro_acesso=regras.precisa_primeiro_acesso(sessao))


@rotas.post("/inicio/primeira-pessoa", response_model=PessoaSaida, status_code=status.HTTP_201_CREATED)
def primeira_pessoa(entrada: PrimeiraPessoaEntrada, resposta: Response, sessao: SessaoBanco) -> PessoaSaida:
    pessoa = regras.criar_primeira_pessoa(sessao, entrada)
    gravar_cookie(resposta, pessoa.id)
    return PessoaSaida.model_validate(pessoa, from_attributes=True)


@rotas.post("/sessao", response_model=PessoaSaida)
def entrar(entrada: EntrarEntrada, resposta: Response, sessao: SessaoBanco) -> PessoaSaida:
    pessoa = regras.entrar(sessao, entrada)
    gravar_cookie(resposta, pessoa.id)
    return PessoaSaida.model_validate(pessoa, from_attributes=True)


@rotas.get("/sessao", response_model=PessoaSaida)
def quem_sou_eu(pessoa: PessoaAtual, request: Request, resposta: Response) -> PessoaSaida:
    # Renova o comprovante quando ele tem mais de 1 dia: a sessão fica aberta enquanto a pessoa usa.
    emitida_em = getattr(request.state, "sessao_emitida_em", 0)
    if time.time() - emitida_em > UM_DIA_EM_SEGUNDOS:
        gravar_cookie(resposta, pessoa.id)
    return PessoaSaida.model_validate(pessoa, from_attributes=True)


@rotas.delete("/sessao", status_code=status.HTTP_204_NO_CONTENT)
def sair(_pessoa: PessoaAtual) -> Response:
    resposta = Response(status_code=status.HTTP_204_NO_CONTENT)
    apagar_cookie(resposta)
    return resposta
