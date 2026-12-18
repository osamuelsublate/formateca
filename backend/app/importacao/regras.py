"""Importação única da planilha que a pessoa já tinha (spec/importacao.md)."""

import csv
import logging
from datetime import timedelta
from pathlib import Path

from sqlmodel import Session

from app.acesso.modelos import Pessoa
from app.banco import agora_utc, travar_para_escrita
from app.formatos import dados as dados_formatos
from app.formatos.link_instagram import interpretar
from app.importacao import dados

ARQUIVO_PLANILHA = Path(__file__).resolve().parent / "formatos_iniciais.csv"
FACILIDADES = {"facil", "media", "dificil"}

registro = logging.getLogger("formateca.importacao")


def ja_importou(sessao: Session) -> bool:
    return dados.obter_instalacao(sessao).importacao_inicial_em is not None


def importar(sessao: Session, pessoa: Pessoa) -> int:
    """Grava os formatos da planilha uma única vez, com a pessoa como quem mandou.

    Pula linhas com link inválido ou com um conteúdo que já está na biblioteca. As datas ficam
    a 1 segundo uma da outra, para a Biblioteca (do mais novo para o mais antigo) mostrar a
    planilha na mesma ordem, com a linha 1 no topo. Não faz commit: quem chama decide.
    Devolve quantos formatos entraram.
    """
    if ja_importou(sessao):
        return 0

    agora = agora_utc()
    with ARQUIVO_PLANILHA.open(encoding="utf-8", newline="") as arquivo:
        linhas = list(csv.DictReader(arquivo))

    # A planilha fica no topo da Biblioteca, acima do que já tinha sido mandado: se algo foi mandado
    # há poucos segundos, a primeira data da planilha avança o suficiente para a última ainda ficar acima.
    inicio = agora
    mais_recente = dados.quando_foi_o_mais_recente(sessao)
    if mais_recente is not None:
        inicio = max(agora, mais_recente + timedelta(seconds=len(linhas)))

    existentes = dados.codigos_na_biblioteca(sessao)
    entraram = 0
    for posicao, linha in enumerate(linhas):
        link = interpretar(linha.get("link", ""))
        nome = (linha.get("nome") or "").strip()[:150]
        facilidade = (linha.get("facilidade") or "").strip()
        if link is None or not nome or facilidade not in FACILIDADES or link.codigo in existentes:
            continue
        dados_formatos.criar(
            sessao,
            codigo=link.codigo,
            tipo=link.tipo,
            link=link.link,
            nome=nome,
            facilidade=facilidade,
            mandado_por_id=pessoa.id,
            mandado_em=inicio - timedelta(seconds=posicao),
        )
        existentes.add(link.codigo)
        entraram += 1

    dados.marcar_importacao(sessao, agora)
    registro.info("Planilha inicial importada: %s formatos.", entraram)
    return entraram


def importar_pendente(sessao: Session) -> int:
    """Ao iniciar: se a planilha ainda não entrou e já existe alguém, importa com a pessoa mais antiga.

    Caso do banco criado antes da onda 2.1, em que o primeiro acesso já tinha sido feito.
    """
    travar_para_escrita(sessao)
    if ja_importou(sessao):
        sessao.rollback()
        return 0
    pessoa = dados.pessoa_mais_antiga(sessao)
    if pessoa is None:
        sessao.rollback()
        return 0
    entraram = importar(sessao, pessoa)
    sessao.commit()
    return entraram
