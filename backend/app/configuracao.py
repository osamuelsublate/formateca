"""Lê a configuração e os segredos de backend/.env."""

from functools import lru_cache
from pathlib import Path

from pydantic import Field, ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict

PASTA_BACKEND = Path(__file__).resolve().parent.parent


class Configuracao(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=PASTA_BACKEND / ".env",
        env_file_encoding="utf-8",
        env_prefix="FORMATECA_",
        extra="ignore",
    )

    chave_sessao: str = Field(min_length=32)
    caminho_banco: str = "dados/formateca.db"
    dias_sessao: int = Field(default=30, ge=1)
    cookie_seguro: bool = False
    # Nomes de servidor aceitos no endereço /mcp (proteção contra DNS rebinding). Ao hospedar,
    # acrescentar o nome público, separado por vírgula (ex.: "formateca.exemplo.com").
    mcp_hosts: str = "127.0.0.1:*,localhost:*"
    # Endereço do MCP que vai no texto da tela "Conectar IA". Ao hospedar, trocar pelo endereço público.
    mcp_url: str = "http://127.0.0.1:8000/mcp"

    @property
    def hosts_mcp(self) -> list[str]:
        return [h.strip() for h in self.mcp_hosts.split(",") if h.strip()]

    @property
    def arquivo_banco(self) -> Path:
        caminho = Path(self.caminho_banco)
        return caminho if caminho.is_absolute() else PASTA_BACKEND / caminho


@lru_cache
def obter_configuracao() -> Configuracao:
    try:
        return Configuracao()
    except ValidationError as erro:
        faltando = ", ".join(
            "FORMATECA_" + str(e["loc"][0]).upper() for e in erro.errors()
        )
        raise RuntimeError(
            f"A Formateca não pode iniciar: confira em backend/.env o valor de {faltando}. "
            "FORMATECA_CHAVE_SESSAO precisa existir e ter pelo menos 32 caracteres "
            "(veja backend/.env.example)."
        ) from None
