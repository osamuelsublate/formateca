FORMATO = {
    "link": "https://www.instagram.com/reels/DZXlTD5RwiE/?igsh=abc",
    "nome": "  Checklist  ",
    "facilidade": "facil",
}


def test_mandar_formato_e_ver_na_lista(cliente_com_sessao):
    cliente = cliente_com_sessao
    assert cliente.get("/api/formatos").json() == {"total": 0, "formatos": []}

    resposta = cliente.post("/api/formatos", json=FORMATO)
    assert resposta.status_code == 201
    formato = resposta.json()
    assert formato["nome"] == "Checklist"
    assert formato["facilidade"] == "facil"
    assert formato["link"] == "https://www.instagram.com/reel/DZXlTD5RwiE/"
    assert formato["incorporacao"] == "https://www.instagram.com/reel/DZXlTD5RwiE/embed/"
    assert formato["mandado_por"]["nome"] == "Ana Souza"
    assert formato["editado_em"] is None
    assert formato["mandado_em"].endswith(("Z", "+00:00"))

    lista = cliente.get("/api/formatos").json()
    assert lista["total"] == 1
    assert lista["formatos"][0]["id"] == formato["id"]


def test_lista_do_mais_novo_para_o_mais_antigo(cliente_com_sessao):
    cliente = cliente_com_sessao
    primeiro = cliente.post("/api/formatos", json={**FORMATO, "link": "https://www.instagram.com/p/AAAA1111/"}).json()
    segundo = cliente.post("/api/formatos", json={**FORMATO, "link": "https://www.instagram.com/p/BBBB2222/"}).json()
    ids = [f["id"] for f in cliente.get("/api/formatos").json()["formatos"]]
    assert ids == [segundo["id"], primeiro["id"]]


def test_mesmo_nome_em_varios_formatos(cliente_com_sessao):
    """O nome é a categoria do formato: vários vídeos podem ter o mesmo nome (spec/dados.md)."""
    cliente = cliente_com_sessao
    for codigo in ("AAAA1111", "BBBB2222", "CCCC3333"):
        resposta = cliente.post("/api/formatos", json={**FORMATO, "link": f"https://www.instagram.com/p/{codigo}/"})
        assert resposta.status_code == 201
    link = "https://www.instagram.com/p/DDDD4444/"
    outro = cliente.post("/api/formatos", json={**FORMATO, "nome": "Narrador", "link": link})
    editado = cliente.put(f"/api/formatos/{outro.json()['id']}", json={**FORMATO, "nome": "Checklist", "link": link})
    assert editado.status_code == 200
    nomes = [f["nome"] for f in cliente.get("/api/formatos").json()["formatos"]]
    assert nomes == ["Checklist"] * 4


def test_campos_obrigatorios(cliente_com_sessao):
    cliente = cliente_com_sessao
    for campo in ("link", "nome", "facilidade"):
        resposta = cliente.post("/api/formatos", json={**FORMATO, campo: ""})
        assert resposta.status_code == 422
        assert resposta.json()["codigo"] == "campo_invalido"
        assert resposta.json()["detalhes"]["campo"] == campo

    sem_nada = cliente.post("/api/formatos", json={})
    assert sem_nada.status_code == 422
    assert set(sem_nada.json()["detalhes"]["campos"]) == {"link", "nome", "facilidade"}


def test_facilidade_so_entre_tres_valores(cliente_com_sessao):
    resposta = cliente_com_sessao.post("/api/formatos", json={**FORMATO, "facilidade": "facilima"})
    assert resposta.status_code == 422
    assert resposta.json()["detalhes"]["campo"] == "facilidade"


def test_link_que_nao_e_do_instagram(cliente_com_sessao):
    resposta = cliente_com_sessao.post("/api/formatos", json={**FORMATO, "link": "https://www.google.com"})
    assert resposta.status_code == 422
    assert resposta.json()["codigo"] == "link_invalido"
    assert cliente_com_sessao.get("/api/formatos").json()["total"] == 0


def test_link_repetido_mesmo_com_caminho_e_parametros_diferentes(cliente_com_sessao):
    cliente = cliente_com_sessao
    original = cliente.post("/api/formatos", json=FORMATO).json()

    repetido = cliente.post(
        "/api/formatos",
        json={"link": "https://www.instagram.com/reel/DZXlTD5RwiE/", "nome": "Outro nome", "facilidade": "media"},
    )
    assert repetido.status_code == 409
    corpo = repetido.json()
    assert corpo["codigo"] == "link_repetido"
    assert corpo["detalhes"] == {"campo": "link", "formato_id": original["id"], "nome": "Checklist"}
    assert cliente.get("/api/formatos").json()["total"] == 1


def test_dados_de_antes_continuam_depois_de_reiniciar(banco_de_teste, novo_cliente):
    from conftest import PRIMEIRA

    primeiro = novo_cliente()
    primeiro.post("/api/inicio/primeira-pessoa", json=PRIMEIRA)
    primeiro.post("/api/formatos", json=FORMATO)
    primeiro.__exit__(None, None, None)

    segundo = novo_cliente()
    segundo.post("/api/sessao", json={"email": PRIMEIRA["email"], "senha": PRIMEIRA["senha"]})
    assert segundo.get("/api/formatos").json()["total"] == 1
