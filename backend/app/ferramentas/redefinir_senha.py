"""Comando de manutenção: redefinir a senha de uma pessoa da equipe (spec/arquitetura.md, "esquecer a senha").

Rodado pelo Claude, a pedido da pessoa, com o backend ligado ou não:

    uv run --no-sync python -m app.ferramentas.redefinir_senha email@exemplo.com

A senha nova é lida da entrada (digitada ou passada por um cano), para não ficar no histórico de comandos.
Grava só o hash; a senha nunca aparece na tela nem em registro.
"""

import argparse
import getpass
import sys

from sqlmodel import Session, select

from app.acesso.modelos import Pessoa
from app.banco import obter_motor
from app.seguranca import gerar_hash

TAMANHO_MINIMO = 8
TAMANHO_MAXIMO = 128


def redefinir(email: str, senha_nova: str) -> str:
    """Troca a senha da pessoa com esse email e devolve o nome dela."""
    if not TAMANHO_MINIMO <= len(senha_nova) <= TAMANHO_MAXIMO:
        raise ValueError(f"A senha precisa ter de {TAMANHO_MINIMO} a {TAMANHO_MAXIMO} caracteres.")
    with Session(obter_motor()) as sessao:
        pessoa = sessao.exec(select(Pessoa).where(Pessoa.email == email.strip().lower())).first()
        if pessoa is None:
            raise ValueError("Nenhuma pessoa da equipe tem esse email.")
        pessoa.senha_hash = gerar_hash(senha_nova)
        sessao.add(pessoa)
        sessao.commit()
        return pessoa.nome


def main(argumentos: list[str] | None = None) -> int:
    leitor = argparse.ArgumentParser(description="Redefine a senha de uma pessoa da equipe.")
    leitor.add_argument("email", help="email da pessoa")
    opcoes = leitor.parse_args(argumentos)

    if sys.stdin.isatty():
        senha = getpass.getpass("Senha nova: ")
    else:
        # O PowerShell pode mandar uma marca invisível (BOM) no começo do texto: ela não é parte da senha.
        senha = sys.stdin.readline().lstrip("﻿").rstrip("\r\n")

    try:
        nome = redefinir(opcoes.email, senha)
    except ValueError as erro:
        print(f"Não deu para redefinir: {erro}", file=sys.stderr)
        return 1
    print(f"Senha redefinida para {nome}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
