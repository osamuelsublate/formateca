"""MCP da Formateca (spec/mcp.md), chamado como uma IA chamaria: JSON-RPC em POST /mcp."""

import json

from sqlmodel import Session, select

from conftest import PRIMEIRA, criar_pessoa

CABECALHOS = {"Accept": "application/json, text/event-stream", "Content-Type": "application/json"}


def _token(email: str = PRIMEIRA["email"]) -> str:
    from app.acesso.modelos import Pessoa
    from app.banco import obter_motor
    from app.mcp.acesso import criar_token

    with Session(obter_motor()) as sessao:
        pessoa = sessao.exec(select(Pessoa).where(Pessoa.email == email.strip().lower())).one()
        return criar_token(sessao, pessoa)


def _chamar(cliente, metodo: str, parametros: dict | None = None, token: str | None = None, numero: int = 1):
    cabecalhos = dict(CABECALHOS)
    if token:
        cabecalhos["Authorization"] = f"Bearer {token}"
    corpo = {"jsonrpc": "2.0", "id": numero, "method": metodo, "params": parametros or {}}
    return cliente.post("/mcp", headers=cabecalhos, content=json.dumps(corpo))


def _ferramenta(cliente, token: str, nome: str, argumentos: dict) -> dict:
    resposta = _chamar(cliente, "tools/call", {"name": nome, "arguments": argumentos}, token)
    assert resposta.status_code == 200, resposta.text
    resultado = resposta.json()["result"]
    return resultado


def _inicializar(cliente, token: str) -> dict:
    resposta = _chamar(
        cliente,
        "initialize",
        {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "teste", "version": "1"}},
        token,
    )
    assert resposta.status_code == 200, resposta.text
    return resposta.json()["result"]


def test_sem_token_ou_com_token_falso_401(cliente_com_sessao):
    cliente = cliente_com_sessao
    sem = _chamar(cliente, "tools/list")
    assert sem.status_code == 401
    assert sem.json()["codigo"] == "sem_token"
    assert sem.headers["www-authenticate"].lower().startswith("bearer")

    falso = _chamar(cliente, "tools/list", token="fmt_isso-nao-existe")
    assert falso.status_code == 401

    # O cookie de sessão do app não serve para o MCP.
    assert cliente.cookies.get("formateca_sessao")
    assert _chamar(cliente, "tools/list").status_code == 401


def test_inicializa_com_instrucoes_e_lista_as_ferramentas(cliente_com_sessao):
    cliente = cliente_com_sessao
    token = _token()
    inicio = _inicializar(cliente, token)
    assert inicio["serverInfo"]["name"] == "Formateca"
    assert "facil" in inicio["instructions"]
    assert "editar_formato" in inicio["instructions"]

    lista = _chamar(cliente, "tools/list", token=token).json()["result"]["tools"]
    assert {f["name"] for f in lista} == {"cadastrar_formato", "conferir_link", "listar_formatos", "editar_formato"}
    editar = next(f for f in lista if f["name"] == "editar_formato")
    assert editar["inputSchema"]["required"] == ["id"]
    cadastrar = next(f for f in lista if f["name"] == "cadastrar_formato")
    assert set(cadastrar["inputSchema"]["required"]) == {"link", "nome", "facilidade"}
    assert "ctx" not in cadastrar["inputSchema"]["properties"]


def test_cadastrar_aparece_na_biblioteca_como_mandado_pela_dona_do_token(cliente_com_sessao):
    cliente = cliente_com_sessao
    criar_pessoa(cliente, {"nome": "Bia Lima", "email": "bia@exemplo.com", "senha": "senha-da-bia-1"})
    token_bia = _token("bia@exemplo.com")

    resultado = _ferramenta(
        cliente,
        token_bia,
        "cadastrar_formato",
        {"link": "https://www.instagram.com/reels/DZXlTD5RwiE/?igsh=x", "nome": "Checklist", "facilidade": "facil"},
    )
    assert not resultado.get("isError"), resultado
    dados = resultado["structuredContent"]
    assert dados["cadastrado"] is True
    assert dados["formato"]["mandado_por"] == "Bia Lima"

    biblioteca = cliente.get("/api/formatos").json()
    assert biblioteca["total"] == 1
    assert biblioteca["formatos"][0]["nome"] == "Checklist"
    assert biblioteca["formatos"][0]["mandado_por"]["nome"] == "Bia Lima"


def test_link_invalido_e_repetido_viram_mensagens_claras(cliente_com_sessao):
    cliente = cliente_com_sessao
    token = _token()
    _ferramenta(
        cliente, token, "cadastrar_formato",
        {"link": "https://www.instagram.com/reel/DZXlTD5RwiE/", "nome": "Checklist", "facilidade": "facil"},
    )

    repetido = _ferramenta(
        cliente, token, "cadastrar_formato",
        {"link": "https://www.instagram.com/reels/DZXlTD5RwiE/", "nome": "Outro", "facilidade": "media"},
    )
    assert repetido["isError"] is True
    assert 'já está na biblioteca com o nome "Checklist"' in repetido["content"][0]["text"]

    invalido = _ferramenta(
        cliente, token, "cadastrar_formato",
        {"link": "https://www.google.com", "nome": "X", "facilidade": "facil"},
    )
    assert invalido["isError"] is True
    assert "não é de um post ou reel do Instagram" in invalido["content"][0]["text"]

    facilidade_errada = _chamar(
        cliente, "tools/call",
        {"name": "cadastrar_formato", "arguments": {"link": "https://www.instagram.com/p/NOVO1234/", "nome": "X", "facilidade": "facilima"}},
        token,
    ).json()
    assert "error" in facilidade_errada or facilidade_errada["result"]["isError"] is True
    assert cliente.get("/api/formatos").json()["total"] == 1


def test_conferir_link(cliente_com_sessao):
    cliente = cliente_com_sessao
    token = _token()
    _ferramenta(
        cliente, token, "cadastrar_formato",
        {"link": "https://www.instagram.com/reel/DZXlTD5RwiE/", "nome": "Checklist", "facilidade": "facil"},
    )
    novo = _ferramenta(cliente, token, "conferir_link", {"link": "instagram.com/p/NOVO1234"})["structuredContent"]
    assert novo == {
        "valido": True,
        "link_normalizado": "https://www.instagram.com/p/NOVO1234/",
        "ja_na_biblioteca": False,
        "formato_existente": None,
    }
    repetido = _ferramenta(cliente, token, "conferir_link", {"link": "https://www.instagram.com/reels/DZXlTD5RwiE/"})
    assert repetido["structuredContent"]["formato_existente"]["nome"] == "Checklist"
    invalido = _ferramenta(cliente, token, "conferir_link", {"link": "https://google.com"})["structuredContent"]
    assert invalido["valido"] is False


def test_listar_com_filtros(cliente_com_sessao):
    cliente = cliente_com_sessao
    token = _token()
    for codigo, nome, facilidade in [
        ("AAAA1111", "Talking head com legenda", "facil"),
        ("BBBB2222", "Tela partida ao meio", "dificil"),
        ("CCCC3333", "Diálogo abrindo porta", "facil"),
    ]:
        _ferramenta(
            cliente, token, "cadastrar_formato",
            {"link": f"https://www.instagram.com/reel/{codigo}/", "nome": nome, "facilidade": facilidade},
        )
    todos = _ferramenta(cliente, token, "listar_formatos", {})["structuredContent"]
    assert todos["total"] == 3
    faceis = _ferramenta(cliente, token, "listar_formatos", {"facilidade": "facil"})["structuredContent"]
    assert [f["nome"] for f in faceis["formatos"]] == ["Diálogo abrindo porta", "Talking head com legenda"]
    busca = _ferramenta(cliente, token, "listar_formatos", {"texto": "dialogo"})["structuredContent"]
    assert [f["nome"] for f in busca["formatos"]] == ["Diálogo abrindo porta"]


def test_token_revogado_deixa_de_funcionar(cliente_com_sessao, capsys):
    from app.ferramentas import token_mcp

    cliente = cliente_com_sessao
    assert token_mcp.main(["criar", PRIMEIRA["email"]]) == 0
    token = capsys.readouterr().out.strip().splitlines()[-1]
    assert token.startswith("fmt_")
    assert _chamar(cliente, "tools/list", token=token).status_code == 200

    assert token_mcp.main(["revogar", PRIMEIRA["email"]]) == 0
    assert _chamar(cliente, "tools/list", token=token).status_code == 401


def test_banco_guarda_so_o_hash_do_token(cliente_com_sessao):
    from app.banco import obter_motor
    from app.mcp.modelos import TokenMcp

    token = _token()
    with Session(obter_motor()) as sessao:
        registros = sessao.exec(select(TokenMcp)).all()
    assert len(registros) == 1
    assert registros[0].token_hash != token
    assert token not in registros[0].token_hash


def _cadastrar(cliente, token, codigo: str, nome: str, facilidade: str = "facil") -> dict:
    resultado = _ferramenta(
        cliente, token, "cadastrar_formato",
        {"link": f"https://www.instagram.com/reel/{codigo}/", "nome": nome, "facilidade": facilidade},
    )
    assert not resultado.get("isError"), resultado
    return resultado["structuredContent"]["formato"]


def test_editar_muda_so_o_que_veio_e_quem_mandou_continua(cliente_com_sessao):
    cliente = cliente_com_sessao
    token_ana = _token()
    formato = _cadastrar(cliente, token_ana, "AAAA1111", "Checklist")
    criar_pessoa(cliente, {"nome": "Bia Lima", "email": "bia@exemplo.com", "senha": "senha-da-bia-1"})
    token_bia = _token("bia@exemplo.com")

    resultado = _ferramenta(cliente, token_bia, "editar_formato", {"id": formato["id"], "facilidade": "dificil"})
    assert not resultado.get("isError"), resultado
    editado = resultado["structuredContent"]["formato"]
    assert editado["nome"] == "Checklist"
    assert editado["facilidade"] == "dificil"
    assert editado["link"] == "https://www.instagram.com/reel/AAAA1111/"

    no_app = cliente.get(f"/api/formatos/{formato['id']}").json()
    assert no_app["facilidade"] == "dificil"
    assert no_app["mandado_por"]["nome"] == "Ana Souza"
    assert no_app["editado_em"] is not None

    renomeado = _ferramenta(
        cliente, token_bia, "editar_formato",
        {"id": formato["id"], "nome": "Checklist na parede", "link": "https://www.instagram.com/p/BBBB2222/"},
    )["structuredContent"]["formato"]
    assert renomeado["nome"] == "Checklist na parede"
    assert renomeado["link"] == "https://www.instagram.com/p/BBBB2222/"
    assert renomeado["facilidade"] == "dificil"


def test_editar_com_erros_vira_mensagem_clara(cliente_com_sessao):
    cliente = cliente_com_sessao
    token = _token()
    primeiro = _cadastrar(cliente, token, "AAAA1111", "Primeiro")
    _cadastrar(cliente, token, "BBBB2222", "Segundo")

    repetido = _ferramenta(
        cliente, token, "editar_formato", {"id": primeiro["id"], "link": "https://www.instagram.com/reel/BBBB2222/"}
    )
    assert repetido["isError"] is True
    assert 'já está na biblioteca com o nome "Segundo"' in repetido["content"][0]["text"]

    sumiu = _ferramenta(cliente, token, "editar_formato", {"id": 9999, "nome": "X"})
    assert sumiu["isError"] is True
    assert "não está na biblioteca" in sumiu["content"][0]["text"]

    nada = _ferramenta(cliente, token, "editar_formato", {"id": primeiro["id"]})
    assert nada["isError"] is True

    vazio = _ferramenta(cliente, token, "editar_formato", {"id": primeiro["id"], "nome": "   "})
    assert vazio["isError"] is True
    assert cliente.get(f"/api/formatos/{primeiro['id']}").json()["nome"] == "Primeiro"
