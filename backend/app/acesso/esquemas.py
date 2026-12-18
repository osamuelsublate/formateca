from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, StringConstraints, field_validator

Nome = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
Senha = Annotated[str, StringConstraints(min_length=8, max_length=128)]


def _email_limpo(valor: object) -> object:
    return valor.strip().lower() if isinstance(valor, str) else valor


class PrimeiraPessoaEntrada(BaseModel):
    model_config = ConfigDict(extra="forbid")

    nome: Nome
    email: EmailStr
    senha: Senha

    _limpar_email = field_validator("email", mode="before")(_email_limpo)

    @field_validator("email")
    @classmethod
    def _tamanho_email(cls, valor: str) -> str:
        if len(valor) > 254:
            raise ValueError("email longo demais")
        return valor


class EntrarEntrada(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: Annotated[str, StringConstraints(min_length=1, max_length=254)]
    senha: Annotated[str, StringConstraints(min_length=1, max_length=128)]

    _limpar_email = field_validator("email", mode="before")(_email_limpo)


class PessoaSaida(BaseModel):
    id: int
    nome: str
    email: str


class InicioSaida(BaseModel):
    precisa_primeiro_acesso: bool
