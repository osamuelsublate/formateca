from datetime import datetime

from sqlmodel import Session, col, delete, select

from app.acesso.modelos import Pessoa
from app.formatos.modelos import Formato


def listar_com_quem_mandou(sessao: Session) -> list[tuple[Formato, Pessoa]]:
    """Todos os formatos, do mais novo para o mais antigo, com a pessoa que mandou."""
    consulta = (
        select(Formato, Pessoa)
        .join(Pessoa, col(Formato.mandado_por_id) == col(Pessoa.id))
        .order_by(col(Formato.mandado_em).desc(), col(Formato.id).desc())
    )
    return list(sessao.exec(consulta).all())


def apagar_com_colecoes(sessao: Session, formato_id: int) -> None:
    """Apaga o formato e, na mesma transação, os itens de coleção de todo mundo ligados a ele
    (a chave estrangeira com ON DELETE CASCADE garante o mesmo)."""
    from app.colecao.modelos import ItemColecao

    sessao.exec(delete(ItemColecao).where(col(ItemColecao.formato_id) == formato_id))
    sessao.exec(delete(Formato).where(col(Formato.id) == formato_id))


def buscar_por_codigo(sessao: Session, codigo: str) -> Formato | None:
    return sessao.exec(select(Formato).where(Formato.codigo_instagram == codigo)).first()


def criar(
    sessao: Session,
    *,
    codigo: str,
    tipo: str,
    link: str,
    nome: str,
    facilidade: str,
    mandado_por_id: int,
    mandado_em: datetime,
) -> Formato:
    formato = Formato(
        codigo_instagram=codigo,
        tipo_link=tipo,
        link=link,
        nome=nome,
        facilidade=facilidade,
        mandado_por_id=mandado_por_id,
        mandado_em=mandado_em,
    )
    sessao.add(formato)
    sessao.flush()
    return formato
