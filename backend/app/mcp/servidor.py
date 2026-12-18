"""Servidor MCP da Formateca (spec/mcp.md): as ações de cadastrar, editar, conferir e listar formatos,
com a descrição que a IA lê para saber o que a Formateca faz. Reaproveita as regras de app/formatos."""

import unicodedata
from typing import Annotated, Any, Literal

from mcp.server.mcpserver import Context, MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from pydantic import Field, ValidationError
from sqlmodel import Session

from app.acesso.modelos import Pessoa
from app.banco import obter_motor
from app.erros import ErroApp
from app.formatos import regras
from app.formatos.esquemas import FormatoEntrada, FormatoSaida
from app.mcp.acesso import pessoa_do_token, token_do_cabecalho

INSTRUCOES = """\
A Formateca é a biblioteca de formatos de anúncios da equipe: cada formato é um vídeo de referência do
Instagram (post ou reel) que a equipe de criadores de conteúdo quer reproduzir, com um nome e uma facilidade.

Facilidade de reproduzir: "facil" (Fácil), "media" (Médio) ou "dificil" (Difícil). Use o que a pessoa disser;
se ela não disser, pergunte. Não invente.

Para cadastrar um formato:
1. Use conferir_link com o link que a pessoa mandou. Se ele não for de um post ou reel do Instagram, ou se
   já estiver na biblioteca, avise a pessoa (dizendo o nome do formato que já existe) e não cadastre.
2. Se faltar o nome ou a facilidade, pergunte à pessoa. Pode sugerir um nome curto que descreva o formato
   (ex.: "Antes e depois com corte seco"), mas confirme com ela.
3. Use cadastrar_formato. O formato aparece na Biblioteca do app, como mandado pela dona do token.

Para saber o que já existe, use listar_formatos (pode filtrar por facilidade e por um trecho do nome).

Para editar um formato (mudar o nome, a facilidade ou o link):
1. Ache o formato com listar_formatos e confirme com a pessoa qual é (diga o nome e o link).
2. Confirme o que vai mudar e use editar_formato só com o que muda; o resto fica como está.
"""

Facilidade = Literal["facil", "media", "dificil"]
NOMES_FACILIDADE = {"facil": "Fácil", "media": "Médio", "dificil": "Difícil"}


def _pessoa(ctx: Context, sessao: Session) -> Pessoa:
    """A pessoa vem do token desta chamada (conferido de novo aqui), nunca de algo que a IA mandou."""
    pessoa = pessoa_do_token(sessao, token_do_cabecalho(ctx.headers))
    if pessoa is None:
        raise ToolError("Token de acesso da Formateca ausente ou inválido.")
    return pessoa


def _resumo(formato: FormatoSaida) -> dict:
    return {
        "id": formato.id,
        "nome": formato.nome,
        "facilidade": formato.facilidade,
        "facilidade_texto": NOMES_FACILIDADE[formato.facilidade],
        "link": formato.link,
        "mandado_por": formato.mandado_por.nome,
        "mandado_em": formato.mandado_em.isoformat(),
    }


def _sem_acentos(texto: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", texto) if not unicodedata.combining(c)).casefold()


def _erro_da_regra(erro: ErroApp) -> ToolError:
    if erro.codigo == "link_invalido":
        return ToolError(
            "Esse link não é de um post ou reel do Instagram. Peça o link pelo botão compartilhar do post."
        )
    if erro.codigo == "link_repetido":
        return ToolError(f'Esse formato já está na biblioteca com o nome "{erro.detalhes.get("nome", "")}".')
    if erro.codigo == "formato_nao_encontrado":
        return ToolError("Esse formato não está na biblioteca. Use listar_formatos para achar o id certo.")
    return ToolError(erro.mensagem)


def criar_servidor_mcp() -> MCPServer:
    servidor = MCPServer(
        name="Formateca",
        title="Formateca",
        description="Biblioteca de formatos de anúncios da equipe: cadastrar, editar, conferir e consultar formatos.",
        instructions=INSTRUCOES,
    )

    @servidor.tool(
        structured_output=True,
        title="Cadastrar formato",
        description=(
            "Cadastra um formato novo na biblioteca. Use depois de conferir_link. "
            "O link precisa ser de um post ou reel do Instagram e não pode já estar na biblioteca."
        ),
    )
    def cadastrar_formato(
        ctx: Context,
        link: Annotated[str, Field(description="Link do post ou reel do Instagram.")],
        nome: Annotated[str, Field(description="Como a equipe vai chamar o formato (1 a 150 caracteres).")],
        facilidade: Annotated[Facilidade, Field(description="Facilidade de reproduzir: facil, media ou dificil.")],
    ) -> dict[str, Any]:
        try:
            entrada = FormatoEntrada(link=link, nome=nome, facilidade=facilidade)
        except ValidationError:
            raise ToolError("Faltou o link, o nome (até 150 caracteres) ou a facilidade (facil, media ou dificil).")
        with Session(obter_motor()) as sessao:
            pessoa = _pessoa(ctx, sessao)
            try:
                formato = regras.mandar(sessao, entrada, pessoa)
            except ErroApp as erro:
                raise _erro_da_regra(erro) from None
        return {"cadastrado": True, "formato": _resumo(formato)}

    @servidor.tool(
        structured_output=True,
        title="Conferir link",
        description=(
            "Confere um link antes de cadastrar: diz se é de um post ou reel do Instagram e se já está "
            "na biblioteca (e com qual nome). Não muda nada."
        ),
    )
    def conferir_link(
        ctx: Context,
        link: Annotated[str, Field(description="Link do post ou reel do Instagram.")],
    ) -> dict[str, Any]:
        from app.formatos.esquemas import ConferirLinkEntrada

        with Session(obter_motor()) as sessao:
            _pessoa(ctx, sessao)
            try:
                resultado = regras.conferir_link(sessao, ConferirLinkEntrada(link=link))
            except (ErroApp, ValidationError):
                return {"valido": False, "motivo": "Não é um link de post ou reel do Instagram."}
        return {
            "valido": True,
            "link_normalizado": resultado.link_normalizado,
            "ja_na_biblioteca": resultado.repetido is not None,
            "formato_existente": resultado.repetido.model_dump() if resultado.repetido else None,
        }

    @servidor.tool(
        structured_output=True,
        title="Listar formatos",
        description=(
            "Lista os formatos da biblioteca, do mais novo para o mais antigo. Filtros opcionais: "
            "facilidade (facil, media, dificil) e um trecho do nome. Não muda nada."
        ),
    )
    def listar_formatos(
        ctx: Context,
        facilidade: Annotated[Facilidade | None, Field(description="Só os desta facilidade.")] = None,
        texto: Annotated[str | None, Field(description="Só os que têm este trecho no nome.")] = None,
        limite: Annotated[int, Field(ge=1, le=200, description="Quantos no máximo (padrão 50).")] = 50,
    ) -> dict[str, Any]:
        with Session(obter_motor()) as sessao:
            pessoa = _pessoa(ctx, sessao)
            formatos = regras.listar(sessao, pessoa).formatos
        if facilidade:
            formatos = [f for f in formatos if f.facilidade == facilidade]
        if texto and texto.strip():
            trecho = _sem_acentos(texto.strip())
            formatos = [f for f in formatos if trecho in _sem_acentos(f.nome)]
        return {"total": len(formatos), "formatos": [_resumo(f) for f in formatos[:limite]]}

    @servidor.tool(
        structured_output=True,
        title="Editar formato",
        description=(
            "Muda o nome, a facilidade ou o link de um formato que já está na biblioteca. Mande só o que muda; "
            "o resto fica como está. Ache o id com listar_formatos e confirme com a pessoa antes. "
            "O link novo precisa ser de um post ou reel do Instagram e não pode ser de outro formato."
        ),
    )
    def editar_formato(
        ctx: Context,
        id: Annotated[int, Field(description="O id do formato (vem de listar_formatos).")],
        nome: Annotated[str | None, Field(description="Nome novo (1 a 150 caracteres).")] = None,
        facilidade: Annotated[Facilidade | None, Field(description="Facilidade nova: facil, media ou dificil.")] = None,
        link: Annotated[str | None, Field(description="Link novo do post ou reel do Instagram.")] = None,
    ) -> dict[str, Any]:
        if nome is None and facilidade is None and link is None:
            raise ToolError("Diga o que muda: o nome, a facilidade ou o link.")
        with Session(obter_motor()) as sessao:
            pessoa = _pessoa(ctx, sessao)
            try:
                atual = regras.obter(sessao, id, pessoa)
                try:
                    entrada = FormatoEntrada(
                        link=link if link is not None else atual.link,
                        nome=nome if nome is not None else atual.nome,
                        facilidade=facilidade if facilidade is not None else atual.facilidade,
                    )
                except ValidationError:
                    raise ToolError("O nome precisa ter de 1 a 150 caracteres, e a facilidade é facil, media ou dificil.")
                formato = regras.editar(sessao, id, entrada, pessoa)
            except ErroApp as erro:
                raise _erro_da_regra(erro) from None
        return {"editado": True, "formato": _resumo(formato)}

    return servidor
