"""Convite por link de uso único (spec/telas.md, Equipe e Criar conta pelo convite)."""

import hashlib
import secrets

from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.acesso.modelos import Pessoa
from app.banco import agora_utc, travar_para_escrita
from app.convites.esquemas import ContaPeloConviteEntrada, ConviteCriado, ConviteSituacao
from app.convites.modelos import Convite
from app.erros import ErroApp
from app.pessoas import dados as dados_pessoas
from app.seguranca import gerar_hash

TAMANHO_MAXIMO_CODIGO = 128


def _hash(codigo: str) -> str:
    return hashlib.sha256(codigo.encode("utf-8")).hexdigest()


def _convite_invalido() -> ErroApp:
    return ErroApp(
        404,
        "convite_invalido",
        "Esse convite já foi usado ou não existe. Peça um link novo para quem te convidou.",
    )


def _email_ja_cadastrado() -> ErroApp:
    return ErroApp(409, "email_ja_cadastrado", "Esse email já tem acesso à Formateca.", {"campo": "email"})


def _convite_valido(sessao: Session, codigo: str) -> Convite:
    if not codigo or len(codigo) > TAMANHO_MAXIMO_CODIGO:
        raise _convite_invalido()
    convite = sessao.exec(select(Convite).where(Convite.codigo_hash == _hash(codigo))).first()
    if convite is None or convite.usado_em is not None:
        raise _convite_invalido()
    return convite


def criar(sessao: Session, quem_convida: Pessoa) -> ConviteCriado:
    codigo = secrets.token_urlsafe(32)
    convite = Convite(codigo_hash=_hash(codigo), criado_por_id=quem_convida.id, criado_em=agora_utc())
    sessao.add(convite)
    sessao.commit()
    sessao.refresh(convite)
    return ConviteCriado(codigo=codigo, criado_em=convite.criado_em)


def situacao(sessao: Session, codigo: str) -> ConviteSituacao:
    convite = _convite_valido(sessao, codigo)
    quem = sessao.get(Pessoa, convite.criado_por_id)
    return ConviteSituacao(convidado_por=quem.nome if quem else "Alguém da equipe")


def criar_conta(sessao: Session, codigo: str, entrada: ContaPeloConviteEntrada) -> Pessoa:
    """Cria a conta e marca o convite como usado na mesma transação, com trava de escrita:
    dois envios ao mesmo tempo com o mesmo link não criam duas contas."""
    senha_hash = gerar_hash(entrada.senha)  # antes da trava: o Argon2 é lento de propósito
    travar_para_escrita(sessao)
    try:
        convite = _convite_valido(sessao, codigo)
        if dados_pessoas.buscar_por_email(sessao, entrada.email) is not None:
            raise _email_ja_cadastrado()
        pessoa = dados_pessoas.criar(sessao, entrada.nome, entrada.email, senha_hash)
        convite.usado_em = agora_utc()
        convite.pessoa_criada_id = pessoa.id
        sessao.add(convite)
        sessao.commit()
    except ErroApp:
        sessao.rollback()
        raise
    except IntegrityError:
        sessao.rollback()
        raise _email_ja_cadastrado() from None
    sessao.refresh(pessoa)
    return pessoa
