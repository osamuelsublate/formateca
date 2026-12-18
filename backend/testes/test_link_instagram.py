import pytest

from app.formatos.link_instagram import interpretar


@pytest.mark.parametrize(
    ("texto", "tipo", "codigo"),
    [
        # Exemplos de spec/importacao.md e da planilha original
        ("https://www.instagram.com/reels/DZXlTD5RwiE/", "reel", "DZXlTD5RwiE"),
        ("https://www.instagram.com/p/DdHYhkZAOjU/?stkn=eWZtMWdyazkzMGky", "p", "DdHYhkZAOjU"),
        ("https://www.instagram.com/p/DcumL3xse80/?igsi=dnNnMHI3aGt0MHl1", "p", "DcumL3xse80"),
        ("https://www.instagram.com/reels/DYZoKihB2z-/", "reel", "DYZoKihB2z-"),
        ("https://www.instagram.com/reels/DXciLXWCQA_/", "reel", "DXciLXWCQA_"),
        # Variações aceitas
        ("https://www.instagram.com/reel/ABC123xyz/", "reel", "ABC123xyz"),
        ("instagram.com/reel/ABC123xyz", "reel", "ABC123xyz"),
        ("http://m.instagram.com/p/ABC123xyz/#comentarios", "p", "ABC123xyz"),
        ("https://instagr.am/p/ABC123xyz/", "p", "ABC123xyz"),
        ("https://www.instagram.com/tv/ABC123xyz/", "p", "ABC123xyz"),
        ("https://www.instagram.com/alguem.perfil/reel/ABC123xyz/?igsh=MWx0", "reel", "ABC123xyz"),
        ("  https://www.instagram.com/reel/ABC123xyz/  ", "reel", "ABC123xyz"),
    ],
)
def test_links_aceitos(texto, tipo, codigo):
    link = interpretar(texto)
    assert link is not None
    assert link.tipo == tipo
    assert link.codigo == codigo
    assert link.link == f"https://www.instagram.com/{tipo}/{codigo}/"
    assert link.incorporacao == f"https://www.instagram.com/{tipo}/{codigo}/embed/"


@pytest.mark.parametrize(
    "texto",
    [
        "",
        "https://www.google.com",
        "https://www.instagram.com/",
        "https://www.instagram.com/alguem/",
        "https://www.instagram.com/share/reel/BAabc123/",
        "https://sharing.clickup.com/36690067/wb/h/12zp4k-65833/1394a5812aad3ff",
        "https://www.instagram.com.golpe.com/p/ABC123xyz/",
        "https://www.facebook.com/reel/ABC123xyz/",
        "(não achei)",
    ],
)
def test_links_recusados(texto):
    assert interpretar(texto) is None


def test_todos_os_73_links_da_planilha_sao_aceitos_e_diferentes():
    import re
    from pathlib import Path

    tabela = (Path(__file__).resolve().parents[2] / "spec" / "importacao.md").read_text(encoding="utf-8")
    links = re.findall(r"\| (https://www\.instagram\.com/\S+) \|", tabela)
    assert len(links) == 73
    codigos = set()
    for texto in links:
        link = interpretar(texto)
        assert link is not None, texto
        codigos.add(link.codigo)
    assert len(codigos) == 73


def test_mesmo_conteudo_por_caminhos_diferentes_tem_o_mesmo_codigo():
    a = interpretar("https://www.instagram.com/reels/DZXlTD5RwiE/")
    b = interpretar("https://www.instagram.com/reel/DZXlTD5RwiE/?igsh=xyz")
    assert a == b
