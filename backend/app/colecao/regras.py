from sqlmodel import Session

from app.acesso.modelos import Pessoa
from app.banco import agora_utc
from app.colecao import dados
from app.colecao.esquemas import FormatoNaColecao, ListaColecao
from app.erros import ErroApp
from app.formatos.modelos import Formato
from app.formatos.regras import para_saida


def listar(sessao: Session, pessoa: Pessoa) -> ListaColecao:
    """Só os itens da pessoa autenticada (o id vem do comprovante, nunca do navegador)."""
    formatos = [
        FormatoNaColecao(
            **para_saida(formato, quem_mandou, na_minha_colecao=True).model_dump(),
            guardado_em=guardado_em,
        )
        for formato, quem_mandou, guardado_em in dados.listar(sessao, pessoa.id)
    ]
    return ListaColecao(total=len(formatos), formatos=formatos)


def guardar(sessao: Session, pessoa: Pessoa, formato_id: int) -> None:
    if sessao.get(Formato, formato_id) is None:
        raise ErroApp(404, "formato_nao_encontrado", "Esse formato não está mais na biblioteca.")
    dados.guardar(sessao, pessoa.id, formato_id, agora_utc())
    sessao.commit()


def tirar(sessao: Session, pessoa: Pessoa, formato_id: int) -> None:
    """Mexe só na coleção de quem pede; se não estava guardado, também dá certo."""
    dados.tirar(sessao, pessoa.id, formato_id)
    sessao.commit()
