# MCP da Formateca

Pedido da pessoa em 18/12/2026: "implementar um MCP, onde eu possa conectar com o Claude ou Muse para cadastrar novos formatos de forma ainda mais fácil". O MCP é uma camada sobre as mesmas regras da API, com a descrição de cada ação para a IA saber o que a Formateca faz.

## O que entra

* **Endereço:** `/mcp` no próprio backend (transporte Streamable HTTP do protocolo MCP). Hoje: `http://127.0.0.1:8000/mcp`; depois de hospedar, o mesmo caminho no endereço público.
* **Acesso:** cada chamada leva `Authorization: Bearer <token>`. O token é pessoal (pertence a uma pessoa da equipe) e os formatos cadastrados por ele aparecem como mandados por essa pessoa. Sem token válido: 401.
* **Tokens:** criados pelo Claude, a pedido, com um comando de manutenção (como a senha esquecida). O token aparece uma vez só, na hora de criar; o banco guarda só o resumo (hash SHA-256). O mesmo comando revoga os tokens de uma pessoa.
* **Ferramentas (ações) para a IA:**
  * `cadastrar_formato(link, nome, facilidade)`: as mesmas regras de "Mandar formato" (spec/telas.md): link de post ou reel do Instagram, sem repetir na biblioteca, nome de 1 a 150 caracteres, facilidade `facil`, `media` ou `dificil`.
  * `conferir_link(link)`: diz se o link é válido e se já está na biblioteca (e com qual nome).
  * `listar_formatos(facilidade?, texto?)`: os formatos da biblioteca, do mais novo para o mais antigo, com filtro opcional por facilidade e por um trecho do nome. Só leitura.
  * `editar_formato(id, nome?, facilidade?, link?)` (pedido da pessoa em 18/12/2026: "a IA pode editar, libera isso também"): muda só o que vier (o resto fica como está), com as mesmas regras de "Editar formato" (spec/telas.md): link de post ou reel do Instagram e sem repetir com outro formato, nome de 1 a 150 caracteres, facilidade `facil`, `media` ou `dificil`. Grava quando foi editado; quem mandou não muda. A IA acha o `id` com `listar_formatos` e confirma com a pessoa antes de editar.
* **Instruções para a IA:** o que é a Formateca, o que significa cada facilidade, e que ela deve conferir o link antes e perguntar à pessoa o nome e a facilidade quando não souber.

## Tela "Conectar IA" (pedido da pessoa em 18/12/2026)

"Cada usuário pode criar o próprio token via frontend, só pode criar um único token por usuário" e "na página de criação de token, deixa um textarea, tipo um prompt/doc pra só copiar por um botão e jogar no Claude, que ele conecta tudo a partir desse prompt".

* **Onde fica:** tela própria "Conectar IA" (`/conectar-ia`), no menu da conta (celular) e na barra lateral, depois de Equipe (computador). Cada pessoa só vê e mexe no próprio token.
* **Um token por pessoa:** se ela já tem um, não cria outro; para trocar, revoga o atual e cria um novo.
* **Estados da tela:**
  * **Sem token:** texto curto do que é ("Conecte o Claude ou outra IA à Formateca para cadastrar formatos conversando.") e o botão principal "Criar token".
  * **Logo depois de criar:** aviso de que o token aparece só agora; uma caixa de texto (só leitura) com o texto pronto para colar na IA, com o endereço do MCP, o token e o passo a passo de conexão (inclusive o comando do Claude Code); botão "Copiar texto" (aviso "Texto copiado").
  * **Já tem token (criado antes):** "Você já tem um token, criado em [data]" e "usado pela última vez em [data]" (ou "ainda não usado"); explica que por segurança ele não aparece de novo; botão "Revogar token".
  * **Revogar:** janela de confirmação "Revogar o token?" / "A IA conectada com ele deixa de cadastrar formatos. Depois você pode criar outro." / "Revogar token" (perigo) e "Cancelar".
* O comando de manutenção continua existindo e respeita a regra de um token por pessoa.

## O que não entra (por enquanto)

* Apagar, coleção e equipe pelo MCP (editar entrou em 18/12/2026).
* Login pelo navegador (OAuth) para conectar pelos conectores do claude.ai: o token pessoal cobre os clientes que aceitam cabeçalho de autorização. Fica para quando a Formateca for hospedada, se for preciso.

## Implicações técnicas

* Biblioteca oficial do protocolo (`mcp`, FastMCP) montada no FastAPI, reaproveitando `app/formatos/regras.py` (nenhuma regra duplicada).
* Tabela nova `token_mcp` (pessoa, hash do token, criado em, último uso), mudança numerada 0005; a 0006 torna a pessoa única (um token por pessoa).
* Operações da API (com sessão do app): `GET /api/mcp/token` (se tem, quando criou, último uso, endereço do MCP), `POST /api/mcp/token` (201 com o token, uma vez; 409 `token_ja_existe`), `DELETE /api/mcp/token` (204). O endereço do MCP vem de `FORMATECA_MCP_URL` (hoje `http://127.0.0.1:8000/mcp`).
* A pessoa do token vale só durante a chamada; toda ferramenta usa essa pessoa, nunca uma vinda da IA.
* Ao hospedar: liberar o nome do servidor público na proteção contra DNS rebinding do transporte MCP.
