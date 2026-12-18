import csv
from pathlib import Path

from conftest import PRIMEIRA

PLANILHA = Path(__file__).resolve().parents[1] / "app" / "importacao" / "formatos_iniciais.csv"


def test_planilha_tem_73_linhas_validas_e_entrevistas_diferentes():
    with PLANILHA.open(encoding="utf-8", newline="") as arquivo:
        linhas = list(csv.DictReader(arquivo))
    assert len(linhas) == 73
    assert {l["facilidade"] for l in linhas} <= {"facil", "media", "dificil"}
    entrevistas = [l["link"] for l in linhas if l["nome"] == "Entrevista"]
    assert len(entrevistas) == 2 and entrevistas[0] != entrevistas[1]
    assert linhas[0]["nome"] == "Checklist" and linhas[-1]["nome"] == "Página de notícias"


def test_primeiro_acesso_traz_os_73_formatos_na_ordem_da_planilha(planilha_real, cliente):
    assert cliente.post("/api/inicio/primeira-pessoa", json=PRIMEIRA).status_code == 201

    lista = cliente.get("/api/formatos").json()
    assert lista["total"] == 73
    nomes = [f["nome"] for f in lista["formatos"]]
    assert nomes[0] == "Checklist"
    assert nomes[1] == "Entra e sai da cena"
    assert nomes[-1] == "Página de notícias"
    assert {f["mandado_por"]["nome"] for f in lista["formatos"]} == {"Ana Souza"}
    primeiro = lista["formatos"][0]
    assert primeiro["facilidade"] == "facil"
    assert primeiro["link"] == "https://www.instagram.com/reel/DZXlTD5RwiE/"


def test_importacao_nao_roda_de_novo_ao_reiniciar(planilha_real, novo_cliente):
    primeiro = novo_cliente()
    primeiro.post("/api/inicio/primeira-pessoa", json=PRIMEIRA)
    primeiro.__exit__(None, None, None)

    segundo = novo_cliente()
    segundo.post("/api/sessao", json={"email": PRIMEIRA["email"], "senha": PRIMEIRA["senha"]})
    assert segundo.get("/api/formatos").json()["total"] == 73


def test_banco_que_ja_tinha_pessoa_importa_uma_vez_ao_iniciar_e_pula_link_repetido(
    banco_de_teste, novo_cliente, monkeypatch
):
    # Antes da onda 2.1: primeiro acesso feito e um formato com o mesmo link do "Checklist".
    antes = novo_cliente()
    antes.post("/api/inicio/primeira-pessoa", json=PRIMEIRA)
    mandado = antes.post(
        "/api/formatos",
        json={"link": "https://www.instagram.com/reel/DZXlTD5RwiE/", "nome": "Meu checklist", "facilidade": "media"},
    ).json()
    antes.__exit__(None, None, None)

    # Um banco de antes da onda 2.1 nunca teve a importação: a mudança 0003 cria a marca vazia.
    import sqlite3

    with sqlite3.connect(banco_de_teste) as conexao:
        conexao.execute("update instalacao set importacao_inicial_em = null")

    # Chega a onda 2.1: a planilha de verdade passa a existir e o backend reinicia.
    from app.importacao import regras

    monkeypatch.setattr(regras, "ARQUIVO_PLANILHA", PLANILHA)
    depois = novo_cliente()
    depois.post("/api/sessao", json={"email": PRIMEIRA["email"], "senha": PRIMEIRA["senha"]})
    lista = depois.get("/api/formatos").json()
    assert lista["total"] == 73  # 72 da planilha (o Checklist foi pulado) + o que já existia
    nomes = [f["nome"] for f in lista["formatos"]]
    assert "Checklist" not in nomes
    assert nomes[0] == "Entra e sai da cena"
    assert lista["formatos"][-1]["id"] == mandado["id"]  # o antigo fica depois da planilha
    depois.__exit__(None, None, None)

    de_novo = novo_cliente()
    de_novo.post("/api/sessao", json={"email": PRIMEIRA["email"], "senha": PRIMEIRA["senha"]})
    assert de_novo.get("/api/formatos").json()["total"] == 73


def test_banco_sem_ninguem_nao_importa_ao_iniciar(planilha_real, cliente):
    assert cliente.get("/api/inicio").json() == {"precisa_primeiro_acesso": True}
    from app.banco import obter_motor
    from sqlmodel import Session, text

    with Session(obter_motor()) as sessao:
        assert sessao.exec(text("select count(*) from formato")).one()[0] == 0
