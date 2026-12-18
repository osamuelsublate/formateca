"""Acesso ao MCP por token pessoal (Authorization: Bearer <token>)."""

import hashlib
import json
import secrets
from collections.abc import Mapping

from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, delete, select

from app.acesso.modelos import Pessoa
from app.banco import agora_utc, obter_motor
from app.mcp.modelos import TokenMcp

PREFIXO = "fmt_"


def resumo(token: str) -> str:
    """Hash SHA-256 do token: é o que fica no banco (o token não tem como ser recuperado)."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


class TokenJaExiste(Exception):
    """Regra: um token por pessoa. Para trocar, revoga o atual e cria outro."""


def token_da_pessoa(sessao: Session, pessoa: Pessoa) -> TokenMcp | None:
    return sessao.exec(select(TokenMcp).where(TokenMcp.pessoa_id == pessoa.id)).first()


def criar_token(sessao: Session, pessoa: Pessoa) -> str:
    if token_da_pessoa(sessao, pessoa) is not None:
        raise TokenJaExiste()
    token = PREFIXO + secrets.token_urlsafe(32)
    sessao.add(TokenMcp(pessoa_id=pessoa.id, token_hash=resumo(token), criado_em=agora_utc()))
    try:
        sessao.commit()
    except IntegrityError:
        # Dois pedidos ao mesmo tempo: o banco garante um só.
        sessao.rollback()
        raise TokenJaExiste() from None
    return token


def revogar_tokens(sessao: Session, pessoa: Pessoa) -> int:
    resultado = sessao.exec(delete(TokenMcp).where(TokenMcp.pessoa_id == pessoa.id))
    sessao.commit()
    return resultado.rowcount or 0


def token_do_cabecalho(cabecalhos: Mapping[str, str] | None) -> str | None:
    if not cabecalhos:
        return None
    valor = cabecalhos.get("authorization") or cabecalhos.get("Authorization") or ""
    tipo, _, token = valor.partition(" ")
    if tipo.lower() != "bearer" or not token.strip():
        return None
    return token.strip()


def pessoa_do_token(sessao: Session, token: str | None, registrar_uso: bool = False) -> Pessoa | None:
    if not token or not token.startswith(PREFIXO):
        return None
    registro = sessao.exec(select(TokenMcp).where(TokenMcp.token_hash == resumo(token))).first()
    if registro is None:
        return None
    pessoa = sessao.get(Pessoa, registro.pessoa_id)
    if pessoa is not None and registrar_uso:
        registro.ultimo_uso_em = agora_utc()
        sessao.add(registro)
        sessao.commit()
    return pessoa


def exigir_token(app):
    """Envolve o app do MCP: sem token válido, responde 401 no formato único de erro, antes de qualquer ação."""
    return _ExigirToken(app)


class _ExigirToken:
    """Classe (e não função) para o roteador tratar como um app ASGI inteiro, aceitando POST, GET e DELETE."""

    def __init__(self, app) -> None:
        self.app = app

    async def __call__(self, scope, receive, send) -> None:
        await _protegido(self.app, scope, receive, send)


async def _protegido(app, scope, receive, send) -> None:
    if scope["type"] != "http":
        await app(scope, receive, send)
        return
    cabecalhos = {k.decode("latin-1").lower(): v.decode("latin-1") for k, v in scope.get("headers", [])}
    with Session(obter_motor()) as sessao:
        pessoa = pessoa_do_token(sessao, token_do_cabecalho(cabecalhos), registrar_uso=True)
    if pessoa is None:
        corpo = json.dumps(
            {
                "codigo": "sem_token",
                "mensagem": "Use um token de acesso da Formateca no cabeçalho Authorization: Bearer <token>.",
                "detalhes": {},
            },
            ensure_ascii=False,
        ).encode("utf-8")
        await send(
            {
                "type": "http.response.start",
                "status": 401,
                "headers": [
                    (b"content-type", b"application/json; charset=utf-8"),
                    (b"www-authenticate", b'Bearer realm="formateca"'),
                    (b"cache-control", b"no-store"),
                    (b"x-content-type-options", b"nosniff"),
                ],
            }
        )
        await send({"type": "http.response.body", "body": corpo})
        return
    await app(scope, receive, send)
