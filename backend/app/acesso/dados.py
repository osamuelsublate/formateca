from sqlmodel import Session, select

from app.acesso.modelos import Pessoa
from app.banco import agora_utc


def existe_alguem(sessao: Session) -> bool:
    return sessao.exec(select(Pessoa.id).limit(1)).first() is not None


def buscar_por_email(sessao: Session, email: str) -> Pessoa | None:
    return sessao.exec(select(Pessoa).where(Pessoa.email == email)).first()


def criar_pessoa(sessao: Session, nome: str, email: str, senha_hash: str) -> Pessoa:
    pessoa = Pessoa(nome=nome, email=email, senha_hash=senha_hash, cadastrada_em=agora_utc())
    sessao.add(pessoa)
    sessao.flush()
    return pessoa
