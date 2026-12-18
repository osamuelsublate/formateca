from conftest import criar_pessoa
from conftest import PRIMEIRA

BIA = {"nome": "Bia Lima", "email": "bia@exemplo.com", "senha": "senha-da-bia-1"}


def _mandar(cliente, codigo: str, nome: str) -> int:
    resposta = cliente.post(
        "/api/formatos",
        json={"link": f"https://www.instagram.com/reel/{codigo}/", "nome": nome, "facilidade": "facil"},
    )
    assert resposta.status_code == 201
    return resposta.json()["id"]


def _entrar(cliente, dados) -> None:
    cliente.cookies.clear()
    assert cliente.post("/api/sessao", json={"email": dados["email"], "senha": dados["senha"]}).status_code == 200


def _na_colecao(cliente) -> dict[int, bool]:
    return {f["id"]: f["na_minha_colecao"] for f in cliente.get("/api/formatos").json()["formatos"]}


def test_cada_pessoa_tem_a_propria_colecao(cliente_com_sessao):
    cliente = cliente_com_sessao
    a = _mandar(cliente, "AAAA1111", "Formato A")
    b = _mandar(cliente, "BBBB2222", "Formato B")
    criar_pessoa(cliente, BIA)

    assert cliente.put(f"/api/colecao/{a}").status_code == 204
    assert _na_colecao(cliente) == {a: True, b: False}

    _entrar(cliente, BIA)
    assert _na_colecao(cliente) == {a: False, b: False}
    assert cliente.get("/api/colecao").json() == {"total": 0, "formatos": []}
    assert cliente.put(f"/api/colecao/{b}").status_code == 204
    assert cliente.delete(f"/api/colecao/{a}").status_code == 204  # não estava na coleção da Bia

    _entrar(cliente, PRIMEIRA)
    assert _na_colecao(cliente) == {a: True, b: False}  # tirar da Bia não tirou da Ana
    colecao = cliente.get("/api/colecao").json()
    assert [f["id"] for f in colecao["formatos"]] == [a]


def test_guardar_de_novo_nao_duplica_e_tirar_tira(cliente_com_sessao):
    cliente = cliente_com_sessao
    a = _mandar(cliente, "AAAA1111", "Formato A")
    assert cliente.put(f"/api/colecao/{a}").status_code == 204
    assert cliente.put(f"/api/colecao/{a}").status_code == 204
    assert cliente.get("/api/colecao").json()["total"] == 1

    assert cliente.delete(f"/api/colecao/{a}").status_code == 204
    assert cliente.get("/api/colecao").json()["total"] == 0
    assert cliente.delete(f"/api/colecao/{a}").status_code == 204


def test_colecao_do_guardado_por_ultimo_para_o_primeiro(cliente_com_sessao):
    cliente = cliente_com_sessao
    a = _mandar(cliente, "AAAA1111", "Formato A")
    b = _mandar(cliente, "BBBB2222", "Formato B")
    c = _mandar(cliente, "CCCC3333", "Formato C")
    for formato_id in (b, a, c):
        cliente.put(f"/api/colecao/{formato_id}")
    colecao = cliente.get("/api/colecao").json()
    assert [f["id"] for f in colecao["formatos"]] == [c, a, b]
    assert all(f["na_minha_colecao"] for f in colecao["formatos"])
    assert "guardado_em" in colecao["formatos"][0]


def test_formato_que_nao_existe(cliente_com_sessao):
    resposta = cliente_com_sessao.put("/api/colecao/999")
    assert resposta.status_code == 404
    assert resposta.json()["codigo"] == "formato_nao_encontrado"


def test_apagar_formato_tira_da_colecao_de_todo_mundo(cliente_com_sessao):
    """A cascata do banco cumpre a regra; a operação de apagar chega na fase 4."""
    import sqlite3

    from app.configuracao import obter_configuracao

    cliente = cliente_com_sessao
    a = _mandar(cliente, "AAAA1111", "Formato A")
    cliente.put(f"/api/colecao/{a}")
    with sqlite3.connect(obter_configuracao().arquivo_banco) as conexao:
        conexao.execute("PRAGMA foreign_keys=ON")
        conexao.execute("delete from formato where id = ?", (a,))
        restantes = conexao.execute("select count(*) from item_colecao").fetchone()[0]
    assert restantes == 0
