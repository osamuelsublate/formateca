from datetime import datetime

from sqlmodel import Session, col, select

from app.acesso.modelos import Pessoa
from app.formatos.modelos import Formato
from app.importacao.modelos import ID_UNICO, Instalacao


def obter_instalacao(sessao: Session) -> Instalacao:
    instalacao = sessao.get(Instalacao, ID_UNICO)
    if instalacao is None:  # a mudança 0003 cria a linha; isto só protege contra um banco mexido à mão
        instalacao = Instalacao(id=ID_UNICO)
        sessao.add(instalacao)
        sessao.flush()
    return instalacao


def marcar_importacao(sessao: Session, quando: datetime) -> None:
    instalacao = obter_instalacao(sessao)
    instalacao.importacao_inicial_em = quando
    sessao.add(instalacao)


def codigos_na_biblioteca(sessao: Session) -> set[str]:
    return set(sessao.exec(select(Formato.codigo_instagram)).all())


def quando_foi_o_mais_recente(sessao: Session) -> datetime | None:
    consulta = select(Formato).order_by(col(Formato.mandado_em).desc()).limit(1)
    mais_recente = sessao.exec(consulta).first()
    return mais_recente.mandado_em if mais_recente else None


def pessoa_mais_antiga(sessao: Session) -> Pessoa | None:
    consulta = select(Pessoa).order_by(col(Pessoa.cadastrada_em), col(Pessoa.id)).limit(1)
    return sessao.exec(consulta).first()
