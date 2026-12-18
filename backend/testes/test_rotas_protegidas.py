"""Toda rota do app exige sessão, exceto as três da tela Entrar e as duas do link de convite.

Este teste percorre todas as rotas, inclusive as que as próximas ondas acrescentarem.
"""

import re

from fastapi.routing import APIRoute

ROTAS_PUBLICAS = {
    ("GET", "/api/inicio"),
    ("POST", "/api/inicio/primeira-pessoa"),
    ("POST", "/api/sessao"),
    # Quem abre o link de convite ainda não tem conta (spec/arquitetura.md, operações 7a e 7b).
    ("GET", "/api/convites/{codigo}"),
    ("POST", "/api/convites/{codigo}/conta"),
}


def _rotas_da_api(app) -> list[tuple[str, str]]:
    """Lista (método, caminho) de todas as rotas, inclusive as de roteadores incluídos."""
    encontradas = []
    for rota in app.routes:
        if isinstance(rota, APIRoute):
            encontradas += [(m, rota.path) for m in rota.methods]
        elif hasattr(rota, "effective_route_contexts"):
            for contexto in rota.effective_route_contexts():
                encontradas += [(m, contexto.path) for m in contexto.methods]
    return encontradas


def test_todas_as_rotas_respondem_401_sem_sessao(cliente_com_sessao):
    cliente = cliente_com_sessao
    cliente.cookies.clear()

    rotas = _rotas_da_api(cliente.app)
    assert ROTAS_PUBLICAS <= set(rotas), "a lista de rotas não achou as rotas públicas"

    conferidas = 0
    for metodo, caminho in rotas:
        assert caminho.startswith("/api/"), f"rota fora de /api: {caminho}"
        if (metodo, caminho) in ROTAS_PUBLICAS:
            continue
        resposta = cliente.request(metodo, re.sub(r"\{[^}]+\}", "1", caminho), json={})
        assert resposta.status_code == 401, f"{metodo} {caminho} respondeu {resposta.status_code}"
        conferidas += 1
    assert conferidas >= 2


def test_cada_inicio_faz_copia_de_seguranca(banco_de_teste, novo_cliente):
    primeiro = novo_cliente()
    primeiro.post("/api/inicio/primeira-pessoa", json={"nome": "Ana", "email": "a@exemplo.com", "senha": "senha-boa-123"})
    primeiro.__exit__(None, None, None)
    assert banco_de_teste.exists()

    novo_cliente()
    copias = list((banco_de_teste.parent / "copias").glob("*.db"))
    assert len(copias) == 1
