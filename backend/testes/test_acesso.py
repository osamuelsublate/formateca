from conftest import PRIMEIRA


def test_primeira_pessoa_criada_uma_vez_e_recusada_na_segunda(cliente):
    assert cliente.get("/api/inicio").json() == {"precisa_primeiro_acesso": True}

    resposta = cliente.post("/api/inicio/primeira-pessoa", json=PRIMEIRA)
    assert resposta.status_code == 201
    corpo = resposta.json()
    assert corpo["nome"] == "Ana Souza"
    assert corpo["email"] == "ana@exemplo.com"
    assert "senha_hash" not in corpo and "senha" not in corpo
    assert "formateca_sessao" in resposta.cookies

    assert cliente.get("/api/inicio").json() == {"precisa_primeiro_acesso": False}

    outra = {"nome": "Bia", "email": "bia@exemplo.com", "senha": "outra-senha-1"}
    segunda = cliente.post("/api/inicio/primeira-pessoa", json=outra)
    assert segunda.status_code == 409
    assert segunda.json()["codigo"] == "ja_existe_pessoa"


def test_primeira_pessoa_com_senha_curta(cliente):
    resposta = cliente.post(
        "/api/inicio/primeira-pessoa", json={"nome": "Ana", "email": "ana@exemplo.com", "senha": "12345"}
    )
    assert resposta.status_code == 422
    assert resposta.json()["codigo"] == "campo_invalido"
    assert resposta.json()["detalhes"]["campo"] == "senha"
    assert cliente.get("/api/inicio").json() == {"precisa_primeiro_acesso": True}


def test_primeira_pessoa_com_email_invalido(cliente):
    resposta = cliente.post(
        "/api/inicio/primeira-pessoa", json={"nome": "Ana", "email": "ana-sem-arroba", "senha": "senha-boa-123"}
    )
    assert resposta.status_code == 422
    assert resposta.json()["detalhes"]["campo"] == "email"


def test_entrar_com_senha_errada_e_email_inexistente_dao_o_mesmo_erro(cliente_com_sessao):
    cliente = cliente_com_sessao
    cliente.cookies.clear()

    senha_errada = cliente.post("/api/sessao", json={"email": "ana@exemplo.com", "senha": "errada-123"})
    email_inexistente = cliente.post("/api/sessao", json={"email": "ninguem@exemplo.com", "senha": "errada-123"})

    assert senha_errada.status_code == 401
    assert email_inexistente.status_code == 401
    assert senha_errada.json() == email_inexistente.json()
    assert senha_errada.json()["codigo"] == "credenciais_invalidas"


def test_entrar_ver_sessao_e_sair(cliente_com_sessao):
    cliente = cliente_com_sessao
    cliente.cookies.clear()
    assert cliente.get("/api/sessao").status_code == 401

    entrou = cliente.post("/api/sessao", json={"email": " ANA@exemplo.com", "senha": PRIMEIRA["senha"]})
    assert entrou.status_code == 200
    assert "senha_hash" not in entrou.json()

    sessao = cliente.get("/api/sessao")
    assert sessao.status_code == 200
    assert sessao.json()["email"] == "ana@exemplo.com"

    saiu = cliente.delete("/api/sessao")
    assert saiu.status_code == 204
    assert cliente.get("/api/sessao").status_code == 401


def test_cookie_falso_nao_entra(cliente_com_sessao):
    cliente = cliente_com_sessao
    cliente.cookies.clear()
    cliente.cookies.set("formateca_sessao", "isso-nao-e-um-token", path="/api")
    resposta = cliente.get("/api/sessao")
    assert resposta.status_code == 401
    assert resposta.json()["codigo"] == "sem_sessao"


def test_respostas_tem_cabecalhos_de_protecao(cliente):
    resposta = cliente.get("/api/inicio")
    assert resposta.headers["X-Content-Type-Options"] == "nosniff"
    assert resposta.headers["Cache-Control"] == "no-store"
