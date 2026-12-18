"""Regra do link do Instagram (spec/arquitetura.md, "Regra do link").

Aceita endereços de instagram.com, www.instagram.com, m.instagram.com e instagr.am, com ou sem
https://, com ou sem o nome do perfil antes, nos formatos /p/, /reel/, /reels/ e /tv/.
Ignora tudo depois de "?" ou "#". Links curtos /share/ não são aceitos na primeira versão.
O código do post é o que identifica o conteúdo.
"""

import re
from dataclasses import dataclass

_PADRAO = re.compile(
    r"^(?:https?://)?"
    r"(?:(?:www|m)\.)?(?:instagram\.com|instagr\.am)"
    r"(?:/(?!share/)[A-Za-z0-9._]{1,30})?"  # nome do perfil, opcional (/share/ não é perfil)
    r"/(?P<tipo>p|reel|reels|tv)"
    r"/(?P<codigo>[A-Za-z0-9_-]{4,64})"
    r"/?$",
    re.IGNORECASE,
)

_TIPO_NORMAL = {"p": "p", "tv": "p", "reel": "reel", "reels": "reel"}


@dataclass(frozen=True)
class LinkInstagram:
    codigo: str
    tipo: str  # "p" ou "reel"

    @property
    def link(self) -> str:
        return f"https://www.instagram.com/{self.tipo}/{self.codigo}/"

    @property
    def incorporacao(self) -> str:
        return f"{self.link}embed/"


def interpretar(texto: str) -> LinkInstagram | None:
    """Devolve o link normalizado, ou None se não for um post ou reel do Instagram."""
    if not isinstance(texto, str):
        return None
    limpo = texto.strip()
    for separador in ("?", "#"):
        limpo = limpo.split(separador, 1)[0]
    achado = _PADRAO.match(limpo)
    if not achado:
        return None
    tipo = _TIPO_NORMAL[achado.group("tipo").lower()]
    return LinkInstagram(codigo=achado.group("codigo"), tipo=tipo)


def endereco_de_incorporacao(tipo: str, codigo: str) -> str:
    return LinkInstagram(codigo=codigo, tipo=tipo).incorporacao
