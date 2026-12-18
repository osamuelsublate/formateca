"""Conexão com o SQLite e sessão por pedido."""

from collections.abc import Iterator
from datetime import UTC, datetime
from functools import lru_cache

from sqlalchemy import Engine, event
from sqlmodel import Session, create_engine

from app.configuracao import obter_configuracao


def agora_utc() -> datetime:
    """Data e hora atuais em UTC, com fuso (o SQLModel exige e devolve com fuso)."""
    return datetime.now(UTC)


@lru_cache
def obter_motor() -> Engine:
    arquivo = obter_configuracao().arquivo_banco
    arquivo.parent.mkdir(parents=True, exist_ok=True)
    motor = create_engine(
        f"sqlite:///{arquivo.as_posix()}",
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(motor, "connect")
    def _ao_conectar(conexao_dbapi, _registro) -> None:
        # O SQLAlchemy passa a controlar o BEGIN (ver _ao_iniciar), para dar para usar BEGIN IMMEDIATE.
        conexao_dbapi.isolation_level = None
        cursor = conexao_dbapi.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.execute("PRAGMA journal_mode=WAL")
        cursor.close()

    @event.listens_for(motor, "begin")
    def _ao_iniciar(conexao) -> None:
        modo = conexao.get_execution_options().get("sqlite_begin", "DEFERRED")
        conexao.exec_driver_sql(f"BEGIN {modo}")

    return motor


def obter_sessao() -> Iterator[Session]:
    with Session(obter_motor()) as sessao:
        yield sessao


def travar_para_escrita(sessao: Session) -> None:
    """Começa a transação com BEGIN IMMEDIATE: ninguém mais grava até o fim dela.

    Precisa ser a primeira coisa feita na sessão.
    """
    sessao.connection(execution_options={"sqlite_begin": "IMMEDIATE"})
