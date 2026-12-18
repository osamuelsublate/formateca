"""Formato único de erro da API: {codigo, mensagem, detalhes}."""

import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


registro = logging.getLogger("formateca.erros")


class ErroApp(Exception):
    def __init__(
        self,
        status: int,
        codigo: str,
        mensagem: str,
        detalhes: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(mensagem)
        self.status = status
        self.codigo = codigo
        self.mensagem = mensagem
        self.detalhes = detalhes or {}


def _resposta(status: int, codigo: str, mensagem: str, detalhes: dict | None = None) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        content={"codigo": codigo, "mensagem": mensagem, "detalhes": detalhes or {}},
    )


def _nome_do_campo(local: tuple | list) -> str:
    partes = [str(p) for p in local if p not in ("body", "query", "path", "cookie", "header")]
    return ".".join(partes) or "corpo"


def registrar_tratadores(app: FastAPI) -> None:
    @app.exception_handler(ErroApp)
    async def _erro_app(_: Request, erro: ErroApp) -> JSONResponse:
        return _resposta(erro.status, erro.codigo, erro.mensagem, erro.detalhes)

    @app.exception_handler(RequestValidationError)
    async def _erro_validacao(_: Request, erro: RequestValidationError) -> JSONResponse:
        campos = []
        for item in erro.errors():
            nome = _nome_do_campo(item.get("loc", ()))
            if nome not in campos:
                campos.append(nome)
        return _resposta(
            422,
            "campo_invalido",
            "Algum campo não está certo.",
            {"campo": campos[0] if campos else "corpo", "campos": campos},
        )

    @app.exception_handler(StarletteHTTPException)
    async def _erro_http(_: Request, erro: StarletteHTTPException) -> JSONResponse:
        codigos = {404: "nao_encontrado", 405: "metodo_nao_permitido"}
        mensagens = {404: "Endereço não encontrado.", 405: "Ação não permitida neste endereço."}
        return _resposta(
            erro.status_code,
            codigos.get(erro.status_code, "erro_http"),
            mensagens.get(erro.status_code, "Não deu para fazer isso agora."),
        )

    @app.exception_handler(Exception)
    async def _erro_inesperado(request: Request, erro: Exception) -> JSONResponse:
        # Registra só o tipo do erro e o endereço: nunca o corpo do pedido (pode ter senha).
        registro.error("Erro inesperado em %s %s: %s", request.method, request.url.path, type(erro).__name__)
        return _resposta(500, "erro_interno", "Algo deu errado do nosso lado. Tente de novo.")
