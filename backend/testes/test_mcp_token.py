from conftest import criar_pessoa
"""Tela "Conectar IA": cada pessoa cria, vê e revoga o próprio token, um por pessoa (spec/mcp.md)."""

import json

from conftest import PRIMEIRA

BIA = {"nome": "Bia Lima", "email": "bia@exemplo.com", "senha": "senha-da-bia-1"}
CABECALHOS_MCP = {"Accept": "application/json, text/event-stream", "Content-Type": "application/json"}


def _lista_ferramentas(cliente, token: str) -> int:
    corpo = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}})
    return cliente.post("/mcp", headers={**CABECALHOS_MCP, "Authorization": f"Bearer {token}"}, content=corpo).status_code


def _entrar(cliente, dados) -> None:
    cliente.cookies.clear()
    assert cliente.post("/api/sessao", json={"email": dados["email"], "senha": dados["senha"]}).status_code == 200


def test_criar_ver_e_revogar_o_proprio_token(cliente_com_sessao):
    cliente = cliente_com_sessao
    antes = cliente.get("/api/mcp/token").json()
    assert antes["tem_token"] is False and antes["criado_em"] is None
    assert antes["endereco_mcp"] == "http://127.0.0.1:8000/mcp"

    criado = cliente.post("/api/mcp/token")
    assert criado.status_code == 201
    token = criado.json()["token"]
    assert token.startswith("fmt_")
    assert _lista_ferramentas(cliente, token) == 200

    depois = cliente.get("/api/mcp/token").json()
    assert depois["tem_token"] is True
    assert "token" not in depois  # não aparece de novo
    assert depois["ultimo_uso_em"] is not None

    assert cliente.delete("/api/mcp/token").status_code == 204
    assert cliente.get("/api/mcp/token").json()["tem_token"] is False
    assert _lista_ferramentas(cliente, token) == 401


def test_um_token_por_pessoa(cliente_com_sessao):
    cliente = cliente_com_sessao
    assert cliente.post("/api/mcp/token").status_code == 201
    segundo = cliente.post("/api/mcp/token")
    assert segundo.status_code == 409
    assert segundo.json()["codigo"] == "token_ja_existe"

    cliente.delete("/api/mcp/token")
    assert cliente.post("/api/mcp/token").status_code == 201


def test_cada_pessoa_so_mexe_no_proprio_token(cliente_com_sessao):
    cliente = cliente_com_sessao
    criar_pessoa(cliente, BIA)
    token_ana = cliente.post("/api/mcp/token").json()["token"]

    _entrar(cliente, BIA)
    assert cliente.get("/api/mcp/token").json()["tem_token"] is False
    token_bia = cliente.post("/api/mcp/token").json()["token"]
    assert cliente.delete("/api/mcp/token").status_code == 204

    assert _lista_ferramentas(cliente, token_bia) == 401
    assert _lista_ferramentas(cliente, token_ana) == 200
    _entrar(cliente, PRIMEIRA)
    assert cliente.get("/api/mcp/token").json()["tem_token"] is True


def test_comando_respeita_um_token_por_pessoa(cliente_com_sessao, capsys):
    from app.ferramentas import token_mcp

    cliente = cliente_com_sessao
    cliente.post("/api/mcp/token")
    assert token_mcp.main(["criar", PRIMEIRA["email"]]) == 1
    assert "já tem um token" in capsys.readouterr().err
