from sqlmodel import Session

from app.acesso import dados
from app.acesso.esquemas import EntrarEntrada, PrimeiraPessoaEntrada
from app.acesso.modelos import Pessoa
from app.banco import travar_para_escrita
from app.erros import ErroApp
from app.importacao.regras import importar as importar_planilha
from app.seguranca import HASH_FALSO, conferir_senha, gerar_hash


def precisa_primeiro_acesso(sessao: Session) -> bool:
    return not dados.existe_alguem(sessao)


def criar_primeira_pessoa(sessao: Session, entrada: PrimeiraPessoaEntrada) -> Pessoa:
    """Regra: cadastrar a primeira pessoa só enquanto não existe ninguém (spec/telas.md).

    A conferência e a gravação ficam na mesma transação, com trava de escrita,
    para duas tentativas ao mesmo tempo não criarem duas "primeiras".
    """
    senha_hash = gerar_hash(entrada.senha)  # antes da trava: o Argon2 é lento de propósito
    travar_para_escrita(sessao)
    if dados.existe_alguem(sessao):
        sessao.rollback()
        raise ErroApp(409, "ja_existe_pessoa", "A Formateca já tem um primeiro acesso. Entre com o seu email e senha.")
    pessoa = dados.criar_pessoa(sessao, entrada.nome, entrada.email, senha_hash)
    # Na mesma transação, a planilha que a equipe já tinha entra na Biblioteca (spec/importacao.md).
    importar_planilha(sessao, pessoa)
    sessao.commit()
    sessao.refresh(pessoa)
    return pessoa


def entrar(sessao: Session, entrada: EntrarEntrada) -> Pessoa:
    pessoa = dados.buscar_por_email(sessao, entrada.email)
    if pessoa is None:
        conferir_senha(entrada.senha, HASH_FALSO)
        raise _credenciais_invalidas()
    if not conferir_senha(entrada.senha, pessoa.senha_hash):
        raise _credenciais_invalidas()
    return pessoa


def _credenciais_invalidas() -> ErroApp:
    return ErroApp(401, "credenciais_invalidas", "Email ou senha não conferem.")
