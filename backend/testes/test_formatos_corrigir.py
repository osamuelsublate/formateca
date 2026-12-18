from conftest import criar_pessoa
from conftest import PRIMEIRA

BIA = {"nome": "Bia Lima", "email": "bia@exemplo.com", "senha": "senha-da-bia-1"}


def _mandar(cliente, codigo: str, nome: str = "Formato", facilidade: str = "facil") -> dict:
    resposta = cliente.post(
        "/api/formatos",
        json={"link": f"https://www.instagram.com/reel/{codigo}/", "nome": nome, "facilidade": facilidade},
    )
    assert resposta.status_code == 201
    return resposta.json()


def _entrar(cliente, dados) -> None:
    cliente.cookies.clear()
    assert cliente.post("/api/sessao", json={"email": dados["email"], "senha": dados["senha"]}).status_code == 200


# Operação 13: apagar ---------------------------------------------------------------------------


def test_apagar_tira_da_biblioteca_e_da_colecao_de_todo_mundo(cliente_com_sessao):
    cliente = cliente_com_sessao
    alvo = _mandar(cliente, "AAAA1111", "Alvo")
    outro = _mandar(cliente, "BBBB2222", "Outro")
    criar_pessoa(cliente, BIA)
    cliente.put(f"/api/colecao/{alvo['id']}")
    _entrar(cliente, BIA)
    cliente.put(f"/api/colecao/{alvo['id']}")
    cliente.put(f"/api/colecao/{outro['id']}")

    assert cliente.delete(f"/api/formatos/{alvo['id']}").status_code == 204

    assert [f["id"] for f in cliente.get("/api/formatos").json()["formatos"]] == [outro["id"]]
    assert [f["id"] for f in cliente.get("/api/colecao").json()["formatos"]] == [outro["id"]]
    _entrar(cliente, PRIMEIRA)
    assert cliente.get("/api/colecao").json()["total"] == 0


def test_apagar_o_que_ja_foi_apagado_tambem_da_certo(cliente_com_sessao):
    cliente = cliente_com_sessao
    alvo = _mandar(cliente, "AAAA1111")
    assert cliente.delete(f"/api/formatos/{alvo['id']}").status_code == 204
    assert cliente.delete(f"/api/formatos/{alvo['id']}").status_code == 204


# Operação 10: conferir link --------------------------------------------------------------------


def test_conferir_link_valido_invalido_e_repetido(cliente_com_sessao):
    cliente = cliente_com_sessao
    checklist = _mandar(cliente, "DZXlTD5RwiE", "Checklist")

    valido = cliente.post("/api/formatos/conferir-link", json={"link": "instagram.com/p/NOVO1234/?igsh=x"})
    assert valido.status_code == 200
    assert valido.json() == {"link_normalizado": "https://www.instagram.com/p/NOVO1234/", "repetido": None}

    invalido = cliente.post("/api/formatos/conferir-link", json={"link": "instagram.com/qualquercoisa"})
    assert invalido.status_code == 422
    assert invalido.json()["codigo"] == "link_invalido"

    repetido = cliente.post(
        "/api/formatos/conferir-link", json={"link": "https://www.instagram.com/reels/DZXlTD5RwiE/"}
    )
    assert repetido.json()["repetido"] == {"id": checklist["id"], "nome": "Checklist"}

    editando_o_proprio = cliente.post(
        "/api/formatos/conferir-link",
        json={"link": "https://www.instagram.com/reels/DZXlTD5RwiE/", "formato_em_edicao_id": checklist["id"]},
    )
    assert editando_o_proprio.json()["repetido"] is None


# Operações 9 e 12: abrir e salvar a edição ----------------------------------------------------


def test_abrir_formato_e_404(cliente_com_sessao):
    cliente = cliente_com_sessao
    alvo = _mandar(cliente, "AAAA1111", "Alvo")
    cliente.put(f"/api/colecao/{alvo['id']}")
    aberto = cliente.get(f"/api/formatos/{alvo['id']}").json()
    assert aberto["nome"] == "Alvo" and aberto["na_minha_colecao"] is True

    sumido = cliente.get("/api/formatos/999")
    assert sumido.status_code == 404
    assert sumido.json()["codigo"] == "formato_nao_encontrado"


def test_editar_muda_nome_facilidade_e_link_sem_mudar_quem_mandou(cliente_com_sessao):
    cliente = cliente_com_sessao
    alvo = _mandar(cliente, "AAAA1111", "Alvo")
    criar_pessoa(cliente, BIA)
    _entrar(cliente, BIA)

    resposta = cliente.put(
        f"/api/formatos/{alvo['id']}",
        json={"link": "https://www.instagram.com/p/ZZZZ9999/", "nome": "Alvo corrigido", "facilidade": "dificil"},
    )
    assert resposta.status_code == 200
    editado = resposta.json()
    assert editado["nome"] == "Alvo corrigido"
    assert editado["facilidade"] == "dificil"
    assert editado["link"] == "https://www.instagram.com/p/ZZZZ9999/"
    assert editado["incorporacao"] == "https://www.instagram.com/p/ZZZZ9999/embed/"
    assert editado["mandado_por"]["nome"] == "Ana Souza"
    assert editado["mandado_em"] == alvo["mandado_em"]
    assert editado["editado_em"] is not None


def test_editar_com_link_de_outro_formato_e_campos_vazios(cliente_com_sessao):
    cliente = cliente_com_sessao
    checklist = _mandar(cliente, "DZXlTD5RwiE", "Checklist")
    alvo = _mandar(cliente, "AAAA1111", "Alvo")

    repetido = cliente.put(
        f"/api/formatos/{alvo['id']}",
        json={"link": "https://www.instagram.com/reels/DZXlTD5RwiE/", "nome": "Alvo", "facilidade": "facil"},
    )
    assert repetido.status_code == 409
    assert repetido.json()["detalhes"]["nome"] == "Checklist"

    mesmo_link = cliente.put(
        f"/api/formatos/{alvo['id']}",
        json={"link": "https://www.instagram.com/reel/AAAA1111/?x=1", "nome": "Alvo", "facilidade": "media"},
    )
    assert mesmo_link.status_code == 200

    sem_nome = cliente.put(
        f"/api/formatos/{alvo['id']}", json={"link": alvo["link"], "nome": " ", "facilidade": "facil"}
    )
    assert sem_nome.status_code == 422 and sem_nome.json()["detalhes"]["campo"] == "nome"

    invalido = cliente.put(
        f"/api/formatos/{checklist['id']}", json={"link": "https://google.com", "nome": "X", "facilidade": "facil"}
    )
    assert invalido.status_code == 422 and invalido.json()["codigo"] == "link_invalido"


def test_editar_formato_apagado(cliente_com_sessao):
    cliente = cliente_com_sessao
    alvo = _mandar(cliente, "AAAA1111", "Alvo")
    cliente.delete(f"/api/formatos/{alvo['id']}")
    resposta = cliente.put(
        f"/api/formatos/{alvo['id']}", json={"link": alvo["link"], "nome": "Alvo", "facilidade": "facil"}
    )
    assert resposta.status_code == 404
    assert resposta.json()["codigo"] == "formato_nao_encontrado"
