import pytest
from fastapi.testclient import TestClient

from app.banco import obter_motor
from app.configuracao import obter_configuracao


def _limpar_caches() -> None:
    try:
        obter_motor().dispose()
    except Exception:
        pass
    obter_motor.cache_clear()
    obter_configuracao.cache_clear()


@pytest.fixture
def banco_de_teste(tmp_path, monkeypatch):
    """Cada teste usa um banco novo numa pasta temporária (nunca o banco de verdade)."""
    monkeypatch.setenv("FORMATECA_CHAVE_SESSAO", "chave-de-teste-" + "x" * 50)
    monkeypatch.setenv("FORMATECA_CAMINHO_BANCO", str(tmp_path / "dados" / "teste.db"))
    monkeypatch.setenv("FORMATECA_MCP_HOSTS", "testserver,127.0.0.1:*")
    # Por padrão a planilha inicial vem vazia, para os testes começarem com a biblioteca vazia.
    # Os testes da importação usam a fixture planilha_real.
    vazia = tmp_path / "planilha_vazia.csv"
    vazia.write_text("nome,facilidade,link\n", encoding="utf-8")
    monkeypatch.setattr("app.importacao.regras.ARQUIVO_PLANILHA", vazia)
    _limpar_caches()
    yield tmp_path / "dados" / "teste.db"
    _limpar_caches()


@pytest.fixture
def planilha_real(banco_de_teste, monkeypatch):
    from app.importacao import regras

    monkeypatch.setattr(regras, "ARQUIVO_PLANILHA", regras.Path(regras.__file__).resolve().parent / "formatos_iniciais.csv")


@pytest.fixture
def novo_cliente(banco_de_teste):
    from app.main import criar_app

    clientes = []

    def _criar() -> TestClient:
        cliente = TestClient(criar_app())
        cliente.__enter__()
        clientes.append(cliente)
        return cliente

    yield _criar
    for cliente in clientes:
        try:
            cliente.__exit__(None, None, None)
        except Exception:
            pass  # já encerrado pelo próprio teste


@pytest.fixture
def cliente(novo_cliente) -> TestClient:
    return novo_cliente()


PRIMEIRA = {"nome": "Ana Souza", "email": "Ana@Exemplo.com ", "senha": "senha-boa-123"}


def criar_pessoa(cliente: TestClient, dados: dict):
    """Cria outra pessoa pelo convite (o único jeito de entrar alguém novo), sem trocar a sessão
    de quem está no cliente: gera o link com a sessão atual e devolve a resposta da criação."""
    codigo = cliente.post("/api/convites").json()["codigo"]
    antes = dict(cliente.cookies)
    resposta = cliente.post(f"/api/convites/{codigo}/conta", json=dados)
    cliente.cookies.clear()
    for nome, valor in antes.items():
        cliente.cookies.set(nome, valor)
    return resposta


@pytest.fixture
def cliente_com_sessao(cliente) -> TestClient:
    resposta = cliente.post("/api/inicio/primeira-pessoa", json=PRIMEIRA)
    assert resposta.status_code == 201
    return cliente
