"""Tela "Conectar IA" (spec/mcp.md): cada pessoa cria, vê e revoga o próprio token do MCP."""

from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel
from sqlmodel import Session

from app.banco import obter_sessao
from app.configuracao import obter_configuracao
from app.erros import ErroApp
from app.mcp.acesso import TokenJaExiste, criar_token, revogar_tokens, token_da_pessoa
from app.seguranca import PessoaAtual

rotas = APIRouter(prefix="/api/mcp", tags=["mcp"])

SessaoBanco = Annotated[Session, Depends(obter_sessao)]


class SituacaoToken(BaseModel):
    tem_token: bool
    criado_em: datetime | None
    ultimo_uso_em: datetime | None
    endereco_mcp: str


class TokenCriado(BaseModel):
    token: str
    criado_em: datetime
    endereco_mcp: str


@rotas.get("/token", response_model=SituacaoToken)
def ver_token(pessoa: PessoaAtual, sessao: SessaoBanco) -> SituacaoToken:
    registro = token_da_pessoa(sessao, pessoa)
    return SituacaoToken(
        tem_token=registro is not None,
        criado_em=registro.criado_em if registro else None,
        ultimo_uso_em=registro.ultimo_uso_em if registro else None,
        endereco_mcp=obter_configuracao().mcp_url,
    )


@rotas.post("/token", response_model=TokenCriado, status_code=status.HTTP_201_CREATED)
def criar(pessoa: PessoaAtual, sessao: SessaoBanco) -> TokenCriado:
    """Regra: um token por pessoa. O token aparece só nesta resposta; o banco guarda só o hash."""
    try:
        token = criar_token(sessao, pessoa)
    except TokenJaExiste:
        raise ErroApp(
            409,
            "token_ja_existe",
            "Você já tem um token. Para criar outro, revogue o atual.",
        ) from None
    registro = token_da_pessoa(sessao, pessoa)
    return TokenCriado(token=token, criado_em=registro.criado_em, endereco_mcp=obter_configuracao().mcp_url)


@rotas.delete("/token", status_code=status.HTTP_204_NO_CONTENT)
def revogar(pessoa: PessoaAtual, sessao: SessaoBanco) -> Response:
    revogar_tokens(sessao, pessoa)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
