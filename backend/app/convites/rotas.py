from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from sqlmodel import Session

from app.acesso.esquemas import PessoaSaida
from app.banco import obter_sessao
from app.convites import regras
from app.convites.esquemas import ContaPeloConviteEntrada, ConviteCriado, ConviteSituacao
from app.seguranca import PessoaAtual, gravar_cookie

rotas = APIRouter(prefix="/api/convites", tags=["convites"])

SessaoBanco = Annotated[Session, Depends(obter_sessao)]


@rotas.post("", response_model=ConviteCriado, status_code=status.HTTP_201_CREATED)
def gerar_convite(pessoa: PessoaAtual, sessao: SessaoBanco) -> ConviteCriado:
    return regras.criar(sessao, pessoa)


@rotas.get("/{codigo}", response_model=ConviteSituacao)
def conferir_convite(codigo: str, sessao: SessaoBanco) -> ConviteSituacao:
    """Pública: quem abre o link ainda não tem conta."""
    return regras.situacao(sessao, codigo)


@rotas.post("/{codigo}/conta", response_model=PessoaSaida, status_code=status.HTTP_201_CREATED)
def criar_conta(codigo: str, entrada: ContaPeloConviteEntrada, resposta: Response, sessao: SessaoBanco) -> PessoaSaida:
    """Pública: cria a conta da pessoa convidada e já a deixa entrar."""
    pessoa = regras.criar_conta(sessao, codigo, entrada)
    gravar_cookie(resposta, pessoa.id)
    return PessoaSaida.model_validate(pessoa, from_attributes=True)
