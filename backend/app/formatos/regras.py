from sqlalchemy.exc import IntegrityError
from sqlmodel import Session

from app.acesso.modelos import Pessoa
from app.banco import agora_utc
from app.colecao import dados as dados_colecao
from app.erros import ErroApp
from app.formatos import dados
from app.formatos.esquemas import (
    ConferirLinkEntrada,
    ConferirLinkSaida,
    FormatoEntrada,
    FormatoResumo,
    FormatoSaida,
    ListaFormatos,
    PessoaResumo,
)
from app.formatos.link_instagram import LinkInstagram, endereco_de_incorporacao, interpretar
from app.formatos.modelos import Formato


def para_saida(formato: Formato, quem_mandou: Pessoa, na_minha_colecao: bool = False) -> FormatoSaida:
    return FormatoSaida(
        na_minha_colecao=na_minha_colecao,
        id=formato.id,
        nome=formato.nome,
        facilidade=formato.facilidade,
        link=formato.link,
        incorporacao=endereco_de_incorporacao(formato.tipo_link, formato.codigo_instagram),
        mandado_por=PessoaResumo(id=quem_mandou.id, nome=quem_mandou.nome),
        mandado_em=formato.mandado_em,
        editado_em=formato.editado_em,
    )


def _saida_para(sessao: Session, formato: Formato, pessoa: Pessoa) -> FormatoSaida:
    quem_mandou = sessao.get(Pessoa, formato.mandado_por_id)
    na_colecao = formato.id in dados_colecao.ids_na_colecao(sessao, pessoa.id)
    return para_saida(formato, quem_mandou, na_colecao)


def listar(sessao: Session, pessoa: Pessoa) -> ListaFormatos:
    """Todos os formatos da equipe; "na_minha_colecao" é de quem pede (pessoa do comprovante)."""
    guardados = dados_colecao.ids_na_colecao(sessao, pessoa.id)
    formatos = [para_saida(f, p, f.id in guardados) for f, p in dados.listar_com_quem_mandou(sessao)]
    return ListaFormatos(total=len(formatos), formatos=formatos)


def _nao_encontrado() -> ErroApp:
    return ErroApp(404, "formato_nao_encontrado", "Esse formato não está mais na biblioteca.")


def _link_invalido() -> ErroApp:
    return ErroApp(422, "link_invalido", "Esse link não é de um post ou reel do Instagram.", {"campo": "link"})


def _link_repetido(existente: Formato) -> ErroApp:
    return ErroApp(
        409,
        "link_repetido",
        "Esse formato já está na biblioteca.",
        {"campo": "link", "formato_id": existente.id, "nome": existente.nome},
    )


def _link_valido(texto: str) -> LinkInstagram:
    """Regra: não deixa mandar link que não seja de um conteúdo do Instagram (spec/telas.md)."""
    link = interpretar(texto)
    if link is None:
        raise _link_invalido()
    return link


def _repetido(sessao: Session, link: LinkInstagram, ignorar_id: int | None = None) -> Formato | None:
    """Regra: não deixa mandar um link que já está na biblioteca, comparando pelo código do post.
    Ao editar, o próprio formato não conta."""
    existente = dados.buscar_por_codigo(sessao, link.codigo)
    if existente is None or existente.id == ignorar_id:
        return None
    return existente


def obter(sessao: Session, formato_id: int, pessoa: Pessoa) -> FormatoSaida:
    formato = sessao.get(Formato, formato_id)
    if formato is None:
        raise _nao_encontrado()
    return _saida_para(sessao, formato, pessoa)


def conferir_link(sessao: Session, entrada: ConferirLinkEntrada) -> ConferirLinkSaida:
    """Conferência do link assim que ele sai do campo (operação 10): mesma regra de mandar e editar."""
    link = _link_valido(entrada.link)
    existente = _repetido(sessao, link, entrada.formato_em_edicao_id)
    return ConferirLinkSaida(
        link_normalizado=link.link,
        repetido=FormatoResumo(id=existente.id, nome=existente.nome) if existente else None,
    )


def mandar(sessao: Session, entrada: FormatoEntrada, pessoa: Pessoa) -> FormatoSaida:
    """Regras de spec/telas.md para "Mandar formato":
    * sem link, nome ou facilidade não salva (garantido pelo esquema de entrada);
    * link que não seja de um conteúdo do Instagram não salva (422 link_invalido);
    * link que já está na biblioteca não salva (409 link_repetido), comparando pelo código do post.
    """
    link = _link_valido(entrada.link)
    existente = _repetido(sessao, link)
    if existente is not None:
        raise _link_repetido(existente)

    formato = dados.criar(
        sessao,
        codigo=link.codigo,
        tipo=link.tipo,
        link=link.link,
        nome=entrada.nome,
        facilidade=entrada.facilidade,
        mandado_por_id=pessoa.id,
        mandado_em=agora_utc(),
    )
    _gravar(sessao, link)
    sessao.refresh(formato)
    return para_saida(formato, pessoa)


def editar(sessao: Session, formato_id: int, entrada: FormatoEntrada, pessoa: Pessoa) -> FormatoSaida:
    """Mesmas regras de mandar (o repetido ignora o próprio formato). Grava editado_em;
    quem mandou e quando foi mandado não mudam."""
    formato = sessao.get(Formato, formato_id)
    if formato is None:
        raise _nao_encontrado()
    link = _link_valido(entrada.link)
    existente = _repetido(sessao, link, ignorar_id=formato.id)
    if existente is not None:
        raise _link_repetido(existente)

    formato.codigo_instagram = link.codigo
    formato.tipo_link = link.tipo
    formato.link = link.link
    formato.nome = entrada.nome
    formato.facilidade = entrada.facilidade
    formato.editado_em = agora_utc()
    sessao.add(formato)
    _gravar(sessao, link)
    sessao.refresh(formato)
    return _saida_para(sessao, formato, pessoa)


def apagar(sessao: Session, formato_id: int) -> None:
    """Regra de spec/telas.md: quando um formato é apagado, ele sai também da coleção de todo mundo.
    Se outra pessoa já apagou, também dá certo."""
    dados.apagar_com_colecoes(sessao, formato_id)
    sessao.commit()


def _gravar(sessao: Session, link: LinkInstagram) -> None:
    try:
        sessao.commit()
    except IntegrityError:
        # Duas pessoas gravaram o mesmo link ao mesmo tempo.
        sessao.rollback()
        existente = dados.buscar_por_codigo(sessao, link.codigo)
        if existente is not None:
            raise _link_repetido(existente) from None
        raise
