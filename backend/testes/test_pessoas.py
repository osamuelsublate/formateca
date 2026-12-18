from conftest import criar_pessoa


def test_lista_em_ordem_alfabetica_sem_senha(cliente_com_sessao):
    cliente = cliente_com_sessao
    criar_pessoa(cliente, {"nome": "Zé Costa", "email": "ze@exemplo.com", "senha": "senha-boa-123"})
    criar_pessoa(cliente, {"nome": "Álvaro Dias", "email": "alvaro@exemplo.com", "senha": "senha-boa-123"})
    lista = cliente.get("/api/pessoas").json()
    assert [p["nome"] for p in lista] == ["Álvaro Dias", "Ana Souza", "Zé Costa"]
    for pessoa in lista:
        assert set(pessoa) == {"id", "nome", "email"}


def test_nao_da_mais_para_cadastrar_pessoa_com_senha(cliente_com_sessao):
    """Ninguém cria senha para outra pessoa: só pelo link de convite (spec/telas.md, Equipe)."""
    resposta = cliente_com_sessao.post(
        "/api/pessoas", json={"nome": "Bia", "email": "bia@exemplo.com", "senha": "senha-boa-123"}
    )
    assert resposta.status_code == 405
    assert len(cliente_com_sessao.get("/api/pessoas").json()) == 1
