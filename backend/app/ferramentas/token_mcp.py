"""Comando de manutenção: criar ou revogar o token pessoal de acesso ao MCP (spec/mcp.md).

Rodado pelo Claude, a pedido da pessoa:

    uv run --no-sync python -m app.ferramentas.token_mcp criar email@exemplo.com
    uv run --no-sync python -m app.ferramentas.token_mcp revogar email@exemplo.com

"criar" mostra o token uma vez só; o banco guarda apenas o hash. Um token por pessoa: se ela já tem,
"criar" recusa. "revogar" apaga o token da pessoa. A pessoa também faz isso sozinha, na tela "Conectar IA".
"""

import argparse
import sys

from sqlmodel import Session, select

from app.acesso.modelos import Pessoa
from app.banco import obter_motor
from app.mcp.acesso import TokenJaExiste, criar_token, revogar_tokens


def main(argumentos: list[str] | None = None) -> int:
    leitor = argparse.ArgumentParser(description="Cria ou revoga o token de acesso ao MCP de uma pessoa.")
    leitor.add_argument("acao", choices=["criar", "revogar"])
    leitor.add_argument("email")
    opcoes = leitor.parse_args(argumentos)

    with Session(obter_motor()) as sessao:
        pessoa = sessao.exec(select(Pessoa).where(Pessoa.email == opcoes.email.strip().lower())).first()
        if pessoa is None:
            print("Nenhuma pessoa da equipe tem esse email.", file=sys.stderr)
            return 1
        if opcoes.acao == "criar":
            try:
                token = criar_token(sessao, pessoa)
            except TokenJaExiste:
                print(f"{pessoa.nome} já tem um token. Para criar outro, revogue o atual.", file=sys.stderr)
                return 1
            print(f"Token do MCP para {pessoa.nome} (guarde agora, ele não aparece de novo):")
            print(token)
        else:
            quantos = revogar_tokens(sessao, pessoa)
            print(f"{quantos} token(s) de {pessoa.nome} revogado(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
