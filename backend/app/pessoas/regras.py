import unicodedata

from sqlmodel import Session

from app.acesso.esquemas import PessoaSaida
from app.pessoas import dados


def _chave_alfabetica(nome: str) -> str:
    """Ordem alfabética sem diferença entre maiúsculas e acentos ("Álvaro" junto de "Alice")."""
    sem_acentos = unicodedata.normalize("NFKD", nome)
    return "".join(c for c in sem_acentos if not unicodedata.combining(c)).casefold()


def listar(sessao: Session) -> list[PessoaSaida]:
    pessoas = sorted(dados.listar(sessao), key=lambda p: (_chave_alfabetica(p.nome), p.id))
    return [PessoaSaida.model_validate(p, from_attributes=True) for p in pessoas]
