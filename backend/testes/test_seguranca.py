"""Conferência de segurança do fechamento (onda 5.3)."""

import re
from pathlib import Path

import pytest

from conftest import PRIMEIRA, criar_pessoa

PASTA_BACKEND = Path(__file__).resolve().parents[1]
RAIZ = PASTA_BACKEND.parent


# Senha esquecida -------------------------------------------------------------------------------


def test_redefinir_senha_pelo_comando(cliente_com_sessao, capsys, monkeypatch):
    import io

    from app.ferramentas import redefinir_senha

    cliente = cliente_com_sessao
    # Com a marca invisível (BOM) que o PowerShell manda no começo, como acontece neste computador.
    monkeypatch.setattr("sys.stdin", io.StringIO("﻿senha-nova-123\r\n"))
    assert redefinir_senha.main([" ANA@exemplo.com "]) == 0
    saida = capsys.readouterr()
    assert "Senha redefinida para Ana Souza." in saida.out
    assert "senha-nova-123" not in saida.out + saida.err

    cliente.cookies.clear()
    antiga = cliente.post("/api/sessao", json={"email": PRIMEIRA["email"], "senha": PRIMEIRA["senha"]})
    assert antiga.status_code == 401
    nova = cliente.post("/api/sessao", json={"email": PRIMEIRA["email"], "senha": "senha-nova-123"})
    assert nova.status_code == 200


def test_redefinir_senha_recusa_email_desconhecido_e_senha_curta(cliente_com_sessao):
    from app.ferramentas.redefinir_senha import redefinir

    with pytest.raises(ValueError):
        redefinir("ninguem@exemplo.com", "senha-boa-123")
    with pytest.raises(ValueError):
        redefinir(PRIMEIRA["email"], "curta")


# Validação de entrada: bordas ------------------------------------------------------------------


@pytest.mark.parametrize(
    ("campo", "valor", "aceito"),
    [
        ("nome", "x" * 80, True),
        ("nome", "x" * 81, False),
        ("senha", "x" * 8, True),
        ("senha", "x" * 7, False),
        ("senha", "x" * 128, True),
        ("senha", "x" * 129, False),
        ("email", ("a" * 64) + "@" + ("b" * 63) + "." + ("c" * 63) + ".com", True),
        ("email", "sem-arroba.com", False),
    ],
)
def test_bordas_do_cadastro_de_pessoa(cliente_com_sessao, campo, valor, aceito):
    dados = {"nome": "Bia", "email": "bia@exemplo.com", "senha": "senha-boa-123", campo: valor}
    resposta = criar_pessoa(cliente_com_sessao, dados)
    assert (resposta.status_code == 201) == aceito, resposta.json()
    assert "senha_hash" not in resposta.text


@pytest.mark.parametrize(("tamanho", "aceito"), [(150, True), (151, False)])
def test_borda_do_nome_do_formato(cliente_com_sessao, tamanho, aceito):
    resposta = cliente_com_sessao.post(
        "/api/formatos",
        json={"link": "https://www.instagram.com/reel/AAAA1111/", "nome": "n" * tamanho, "facilidade": "media"},
    )
    assert (resposta.status_code == 201) == aceito


def test_campos_a_mais_sao_recusados(cliente_com_sessao):
    resposta = cliente_com_sessao.post(
        "/api/formatos",
        json={"link": "https://www.instagram.com/reel/AAAA1111/", "nome": "N", "facilidade": "facil", "mandado_por_id": 99},
    )
    assert resposta.status_code == 422


# Sessão, cookie, cabeçalhos e CORS ------------------------------------------------------------


def test_cookie_de_sessao_protegido(cliente):
    resposta = cliente.post("/api/inicio/primeira-pessoa", json=PRIMEIRA)
    cabecalho = resposta.headers["set-cookie"].lower()
    assert "httponly" in cabecalho
    assert "samesite=strict" in cabecalho
    assert "path=/api" in cabecalho


def test_sem_cors_liberado(cliente):
    resposta = cliente.get("/api/inicio", headers={"Origin": "https://outro-site.com"})
    assert "access-control-allow-origin" not in {k.lower() for k in resposta.headers}
    preflight = cliente.options(
        "/api/sessao", headers={"Origin": "https://outro-site.com", "Access-Control-Request-Method": "POST"}
    )
    assert "access-control-allow-origin" not in {k.lower() for k in preflight.headers}


def test_backend_nao_inicia_sem_chave_ou_com_chave_curta(monkeypatch):
    from app.configuracao import obter_configuracao

    monkeypatch.setenv("FORMATECA_CHAVE_SESSAO", "curta")
    obter_configuracao.cache_clear()
    with pytest.raises(RuntimeError, match="FORMATECA_CHAVE_SESSAO"):
        obter_configuracao()
    obter_configuracao.cache_clear()


# Segredos fora do código ----------------------------------------------------------------------


def test_segredos_fora_do_codigo():
    assert ".env" in (PASTA_BACKEND / ".gitignore").read_text(encoding="utf-8").split()
    exemplo = (PASTA_BACKEND / ".env.example").read_text(encoding="utf-8")
    chave_real = ""
    arquivo_env = PASTA_BACKEND / ".env"
    if arquivo_env.exists():
        achado = re.search(r"FORMATECA_CHAVE_SESSAO=(\S+)", arquivo_env.read_text(encoding="utf-8"))
        chave_real = achado.group(1) if achado else ""
    if chave_real:
        assert chave_real not in exemplo
        codigo = [p for p in (PASTA_BACKEND / "app").rglob("*.py")] + [
            p for p in (RAIZ / "frontend" / "src").rglob("*") if p.is_file()
        ]
        for arquivo in codigo:
            assert chave_real not in arquivo.read_text(encoding="utf-8", errors="ignore"), arquivo


# Cópia de segurança ---------------------------------------------------------------------------


def test_copias_ficam_so_as_30_mais_recentes(tmp_path):
    import os
    import sqlite3

    from app.copia_seguranca import fazer_copia

    banco = tmp_path / "formateca.db"
    with sqlite3.connect(banco) as conexao:
        conexao.execute("create table t (x)")
        conexao.execute("insert into t values (1)")
    pasta = tmp_path / "copias"
    pasta.mkdir()
    for n in range(35):
        antiga = pasta / f"formateca-2026-01-01_0000{n:02d}.db"
        antiga.write_bytes(b"x")
        os.utime(antiga, (1_000_000 + n, 1_000_000 + n))

    nova = fazer_copia(banco)
    copias = list(pasta.glob("formateca-*.db"))
    assert len(copias) == 30
    assert nova in copias
    with sqlite3.connect(nova) as conexao:
        assert conexao.execute("select x from t").fetchone() == (1,)
