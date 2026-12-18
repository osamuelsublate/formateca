"""Cópia de segurança do arquivo do banco, feita a cada início do backend."""

import sqlite3
from contextlib import closing
from datetime import datetime
from pathlib import Path

COPIAS_GUARDADAS = 30


def fazer_copia(arquivo_banco: Path, guardar: int = COPIAS_GUARDADAS) -> Path | None:
    """Copia o banco com a função backup do SQLite e mantém só as cópias mais recentes.

    Não faz nada se o banco ainda não existe (primeira execução).
    """
    if not arquivo_banco.exists():
        return None

    pasta = arquivo_banco.parent / "copias"
    pasta.mkdir(parents=True, exist_ok=True)
    base = f"{arquivo_banco.stem}-{datetime.now():%Y-%m-%d_%H%M%S}"
    destino = pasta / f"{base}.db"
    numero = 1
    while destino.exists():
        destino = pasta / f"{base}-{numero}.db"
        numero += 1

    with closing(sqlite3.connect(arquivo_banco)) as origem, closing(sqlite3.connect(destino)) as copia:
        origem.backup(copia)

    copias = sorted(pasta.glob(f"{arquivo_banco.stem}-*.db"), key=lambda p: p.stat().st_mtime)
    for antiga in copias[:-guardar]:
        antiga.unlink(missing_ok=True)

    return destino
