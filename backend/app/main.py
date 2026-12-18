"""Cria o app: cópia de segurança e atualização do banco ao iniciar, depois as rotas."""

from contextlib import asynccontextmanager

from alembic import command
from alembic.config import Config
from fastapi import FastAPI, Request
from mcp.server.transport_security import TransportSecuritySettings
from sqlmodel import Session
from starlette.routing import Route

from app.acesso.rotas import rotas as rotas_acesso
from app.banco import obter_motor
from app.configuracao import PASTA_BACKEND, obter_configuracao
from app.copia_seguranca import fazer_copia
from app.erros import registrar_tratadores
from app.colecao.rotas import rotas as rotas_colecao
from app.convites.rotas import rotas as rotas_convites
from app.formatos.rotas import rotas as rotas_formatos
from app.importacao.regras import importar_pendente
from app.mcp.acesso import exigir_token
from app.mcp.rotas import rotas as rotas_mcp
from app.mcp.servidor import criar_servidor_mcp
from app.pessoas.rotas import rotas as rotas_pessoas


def preparar_banco() -> None:
    """Faz a cópia de segurança (se o banco já existe), aplica as mudanças numeradas que faltam
    e, se a planilha inicial ainda não entrou e já existe alguém, importa a planilha."""
    config = obter_configuracao()
    fazer_copia(config.arquivo_banco)
    alembic = Config(str(PASTA_BACKEND / "alembic.ini"))
    alembic.set_main_option("script_location", str(PASTA_BACKEND / "migracoes"))
    command.upgrade(alembic, "head")
    with Session(obter_motor()) as sessao:
        importar_pendente(sessao)


def criar_app() -> FastAPI:
    config = obter_configuracao()  # recusa iniciar sem a chave de sessão, dizendo o que falta

    # MCP (spec/mcp.md): mesmo backend, endereço /mcp, acesso por token pessoal.
    servidor_mcp = criar_servidor_mcp()
    app_mcp = servidor_mcp.streamable_http_app(
        streamable_http_path="/mcp",
        stateless_http=True,
        json_response=True,
        transport_security=TransportSecuritySettings(
            enable_dns_rebinding_protection=True,
            allowed_hosts=config.hosts_mcp,
            allowed_origins=[],
        ),
    )
    rota_mcp = app_mcp.routes[0]

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        preparar_banco()
        async with servidor_mcp.session_manager.run():
            yield

    app = FastAPI(
        title="Formateca",
        lifespan=lifespan,
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )

    @app.middleware("http")
    async def _cabecalhos(request: Request, call_next):
        resposta = await call_next(request)
        resposta.headers["X-Content-Type-Options"] = "nosniff"
        resposta.headers["Cache-Control"] = "no-store"
        return resposta

    registrar_tratadores(app)
    app.include_router(rotas_acesso)
    app.include_router(rotas_formatos)
    app.include_router(rotas_pessoas)
    app.include_router(rotas_convites)
    app.include_router(rotas_colecao)
    app.include_router(rotas_mcp)
    app.router.routes.append(Route("/mcp", endpoint=exigir_token(rota_mcp.app)))
    return app


app = criar_app()
