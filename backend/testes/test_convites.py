"""Convite por link de uso único (spec/telas.md, Equipe e Criar conta pelo convite)."""

import sqlite3
from concurrent.futures import ThreadPoolExecutor

from conftest import PRIMEIRA

BIA = {"nome": "Bia Lima", "email": "Bia@Exemplo.com", "senha": "senha-da-bia-1"}


def _gerar(cliente) -> str:
    resposta = cliente.post("/api/convites")
    assert resposta.status_code == 201
    return resposta.json()["codigo"]


def test_gerar_conferir_e_criar_conta_que_ja_entra(cliente_com_sessao):
    cliente = cliente_com_sessao
    codigo = _gerar(cliente)
    assert len(codigo) >= 40

    cliente.cookies.clear()  # quem abre o link não tem conta
    situacao = cliente.get(f"/api/convites/{codigo}")
    assert situacao.status_code == 200
    assert situacao.json() == {"convidado_por": "Ana Souza"}

    criada = cliente.post(f"/api/convites/{codigo}/conta", json=BIA)
    assert criada.status_code == 201
    assert criada.json() == {"id": criada.json()["id"], "nome": "Bia Lima", "email": "bia@exemplo.com"}
    # Já entrou: a sessão é da Bia.
    assert cliente.get("/api/sessao").json()["email"] == "bia@exemplo.com"
    # E entra depois com o próprio email e senha.
    cliente.cookies.clear()
    assert cliente.post("/api/sessao", json={"email": "bia@exemplo.com", "senha": BIA["senha"]}).status_code == 200


def test_o_link_so_funciona_uma_vez(cliente_com_sessao):
    cliente = cliente_com_sessao
    codigo = _gerar(cliente)
    cliente.cookies.clear()
    assert cliente.post(f"/api/convites/{codigo}/conta", json=BIA).status_code == 201

    cliente.cookies.clear()
    assert cliente.get(f"/api/convites/{codigo}").json()["codigo"] == "convite_invalido"
    segunda = cliente.post(
        f"/api/convites/{codigo}/conta", json={"nome": "Caio", "email": "caio@exemplo.com", "senha": "senha-do-caio"}
    )
    assert segunda.status_code == 404
    assert segunda.json()["codigo"] == "convite_invalido"
    assert cliente.post("/api/sessao", json={"email": "caio@exemplo.com", "senha": "senha-do-caio"}).status_code == 401


def test_dois_envios_ao_mesmo_tempo_criam_uma_conta_so(cliente_com_sessao):
    cliente = cliente_com_sessao
    codigo = _gerar(cliente)
    cliente.cookies.clear()
    pessoas = [{"nome": f"P{n}", "email": f"p{n}@exemplo.com", "senha": "senha-boa-123"} for n in range(4)]
    with ThreadPoolExecutor(max_workers=4) as grupo:
        respostas = list(grupo.map(lambda p: cliente.post(f"/api/convites/{codigo}/conta", json=p), pessoas))
    assert sorted(r.status_code for r in respostas) == [201, 404, 404, 404]


def test_codigo_inventado(cliente):
    assert cliente.get("/api/convites/inventado").status_code == 404
    resposta = cliente.post("/api/convites/inventado/conta", json=BIA)
    assert resposta.status_code == 404
    assert resposta.json()["codigo"] == "convite_invalido"


def test_email_que_ja_tem_acesso_nao_gasta_o_convite(cliente_com_sessao):
    cliente = cliente_com_sessao
    codigo = _gerar(cliente)
    cliente.cookies.clear()
    repetido = cliente.post(f"/api/convites/{codigo}/conta", json={**BIA, "email": PRIMEIRA["email"].upper()})
    assert repetido.status_code == 409
    assert repetido.json()["codigo"] == "email_ja_cadastrado"
    # O link continua valendo para a pessoa corrigir o email.
    assert cliente.post(f"/api/convites/{codigo}/conta", json=BIA).status_code == 201


def test_campos_invalidos_nao_gastam_o_convite(cliente_com_sessao):
    cliente = cliente_com_sessao
    codigo = _gerar(cliente)
    cliente.cookies.clear()
    for campo, valor in (("senha", "1234567"), ("email", "bia-sem-arroba"), ("nome", "   ")):
        resposta = cliente.post(f"/api/convites/{codigo}/conta", json={**BIA, campo: valor})
        assert resposta.status_code == 422
        assert resposta.json()["detalhes"]["campo"] == campo
    assert cliente.get(f"/api/convites/{codigo}").status_code == 200


def test_gerar_convite_exige_sessao(cliente):
    assert cliente.post("/api/convites").status_code == 401


def test_o_banco_nao_guarda_o_codigo(cliente_com_sessao, banco_de_teste):
    codigo = _gerar(cliente_com_sessao)
    with sqlite3.connect(banco_de_teste) as conexao:
        linhas = conexao.execute("select * from convite").fetchall()
    assert len(linhas) == 1
    assert codigo not in repr(linhas)
