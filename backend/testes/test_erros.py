"""Toda resposta de erro tem o formato único {codigo, mensagem, detalhes}, sem nada técnico."""

from fastapi.testclient import TestClient

from conftest import PRIMEIRA


def _formato_unico(corpo: dict) -> None:
    assert set(corpo) == {"codigo", "mensagem", "detalhes"}
    assert isinstance(corpo["codigo"], str) and corpo["codigo"]
    assert isinstance(corpo["mensagem"], str) and corpo["mensagem"]
    assert isinstance(corpo["detalhes"], dict)


def test_validacao_rota_inexistente_metodo_errado_e_sem_sessao(cliente):
    _formato_unico(cliente.post("/api/inicio/primeira-pessoa", json={}).json())
    _formato_unico(cliente.get("/api/nao-existe").json())
    assert cliente.get("/api/nao-existe").json()["codigo"] == "nao_encontrado"
    _formato_unico(cliente.put("/api/inicio").json())
    _formato_unico(cliente.get("/api/formatos").json())


def test_regras_de_negocio_tem_formato_unico(cliente_com_sessao):
    cliente = cliente_com_sessao
    _formato_unico(cliente.post("/api/formatos", json={"link": "x", "nome": "a", "facilidade": "facil"}).json())
    _formato_unico(cliente.get("/api/formatos/999").json())
    codigo = cliente.post("/api/convites").json()["codigo"]
    _formato_unico(cliente.post(f"/api/convites/{codigo}/conta", json={**PRIMEIRA}).json())
    _formato_unico(cliente.get("/api/convites/codigo-inventado").json())


def test_corpo_que_nao_e_json(cliente):
    resposta = cliente.post(
        "/api/sessao", content="email=a&senha=b", headers={"Content-Type": "application/x-www-form-urlencoded"}
    )
    assert resposta.status_code == 422
    _formato_unico(resposta.json())


def test_erro_inesperado_vira_500_generico_sem_detalhes(banco_de_teste, monkeypatch, caplog):
    from app.formatos import regras
    from app.main import criar_app

    def quebrar(*_args, **_kwargs):
        raise RuntimeError("detalhe interno com senha-secreta")

    monkeypatch.setattr(regras, "listar", quebrar)
    with TestClient(criar_app(), raise_server_exceptions=False) as cliente:
        cliente.post("/api/inicio/primeira-pessoa", json=PRIMEIRA)
        resposta = cliente.get("/api/formatos")
    assert resposta.status_code == 500
    corpo = resposta.json()
    _formato_unico(corpo)
    assert corpo["codigo"] == "erro_interno"
    assert "senha-secreta" not in resposta.text
    assert "senha-secreta" not in caplog.text
