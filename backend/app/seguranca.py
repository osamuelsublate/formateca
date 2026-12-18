"""Hash de senha, comprovante de sessão (JWT em cookie) e a dependência pessoa_atual."""

from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import Depends, Request, Response, Security
from fastapi.security import APIKeyCookie
from pwdlib import PasswordHash
from sqlmodel import Session

from app.acesso.modelos import Pessoa
from app.banco import obter_sessao
from app.configuracao import obter_configuracao
from app.erros import ErroApp

NOME_COOKIE = "formateca_sessao"
ALGORITMO = "HS256"

_hasher = PasswordHash.recommended()  # Argon2
# Conferido quando o email não existe, para o tempo de resposta não revelar quais emails existem.
HASH_FALSO = _hasher.hash("senha-que-ninguem-usa-na-formateca")


def gerar_hash(senha: str) -> str:
    return _hasher.hash(senha)


def conferir_senha(senha: str, senha_hash: str) -> bool:
    try:
        return _hasher.verify(senha, senha_hash)
    except Exception:
        return False


def criar_token(pessoa_id: int) -> str:
    config = obter_configuracao()
    agora = datetime.now(UTC)
    dados = {
        "sub": str(pessoa_id),
        "iat": int(agora.timestamp()),
        "exp": int((agora + timedelta(days=config.dias_sessao)).timestamp()),
    }
    return jwt.encode(dados, config.chave_sessao, algorithm=ALGORITMO)


def ler_token(token: str) -> dict | None:
    try:
        return jwt.decode(
            token,
            obter_configuracao().chave_sessao,
            algorithms=[ALGORITMO],
            options={"require": ["sub", "iat", "exp"]},
        )
    except jwt.PyJWTError:
        return None


def gravar_cookie(resposta: Response, pessoa_id: int) -> None:
    config = obter_configuracao()
    resposta.set_cookie(
        NOME_COOKIE,
        criar_token(pessoa_id),
        max_age=config.dias_sessao * 24 * 60 * 60,
        httponly=True,
        samesite="strict",
        path="/api",
        secure=config.cookie_seguro,
    )


def apagar_cookie(resposta: Response) -> None:
    resposta.delete_cookie(
        NOME_COOKIE,
        path="/api",
        httponly=True,
        samesite="strict",
        secure=obter_configuracao().cookie_seguro,
    )


_esquema_cookie = APIKeyCookie(name=NOME_COOKIE, auto_error=False)


def _sem_sessao() -> ErroApp:
    return ErroApp(401, "sem_sessao", "Entre na Formateca para continuar.")


def pessoa_atual(
    request: Request,
    token: Annotated[str | None, Security(_esquema_cookie)],
    sessao: Annotated[Session, Depends(obter_sessao)],
) -> Pessoa:
    """Regra: usar qualquer tela, exceto Entrar, só estando autenticado (spec/telas.md)."""
    if not token:
        raise _sem_sessao()
    dados = ler_token(token)
    if dados is None:
        raise _sem_sessao()
    try:
        pessoa_id = int(dados["sub"])
    except (TypeError, ValueError):
        raise _sem_sessao() from None
    pessoa = sessao.get(Pessoa, pessoa_id)
    if pessoa is None:
        raise _sem_sessao()
    request.state.sessao_emitida_em = dados["iat"]
    return pessoa


PessoaAtual = Annotated[Pessoa, Depends(pessoa_atual)]
