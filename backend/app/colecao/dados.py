"""Consultas da coleção. Toda função recebe a pessoa: não existe leitura de itens sem ela
(regra de spec/telas.md: ninguém vê a coleção de outra pessoa)."""

from datetime import datetime

from sqlalchemy.dialects.sqlite import insert
from sqlmodel import Session, col, delete, select

from app.acesso.modelos import Pessoa
from app.colecao.modelos import ItemColecao
from app.formatos.modelos import Formato


def ids_na_colecao(sessao: Session, pessoa_id: int) -> set[int]:
    consulta = select(ItemColecao.formato_id).where(ItemColecao.pessoa_id == pessoa_id)
    return set(sessao.exec(consulta).all())


def listar(sessao: Session, pessoa_id: int) -> list[tuple[Formato, Pessoa, datetime]]:
    """Os formatos da coleção da pessoa, do guardado por último para o primeiro, com quem mandou."""
    consulta = (
        select(Formato, Pessoa, ItemColecao.guardado_em)
        .join(ItemColecao, col(ItemColecao.formato_id) == col(Formato.id))
        .join(Pessoa, col(Formato.mandado_por_id) == col(Pessoa.id))
        .where(ItemColecao.pessoa_id == pessoa_id)
        .order_by(col(ItemColecao.guardado_em).desc(), col(Formato.id).desc())
    )
    return list(sessao.exec(consulta).all())


def guardar(sessao: Session, pessoa_id: int, formato_id: int, quando: datetime) -> None:
    """Guardar de novo o que já está guardado não duplica nem muda a data."""
    comando = (
        insert(ItemColecao)
        .values(pessoa_id=pessoa_id, formato_id=formato_id, guardado_em=quando)
        .on_conflict_do_nothing(index_elements=["pessoa_id", "formato_id"])
    )
    sessao.exec(comando)


def tirar(sessao: Session, pessoa_id: int, formato_id: int) -> None:
    sessao.exec(
        delete(ItemColecao).where(
            col(ItemColecao.pessoa_id) == pessoa_id,
            col(ItemColecao.formato_id) == formato_id,
        )
    )
