from sqlmodel import Session, select

from app.acesso.modelos import Pessoa
from app.banco import agora_utc


def listar(sessao: Session) -> list[Pessoa]:
    return list(sessao.exec(select(Pessoa)).all())


def buscar_por_email(sessao: Session, email: str) -> Pessoa | None:
    return sessao.exec(select(Pessoa).where(Pessoa.email == email)).first()


def criar(sessao: Session, nome: str, email: str, senha_hash: str) -> Pessoa:
    pessoa = Pessoa(nome=nome, email=email, senha_hash=senha_hash, cadastrada_em=agora_utc())
    sessao.add(pessoa)
    sessao.flush()
    return pessoa
