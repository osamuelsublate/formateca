# Fase 6: MCP para cadastrar formatos pela IA

Objetivo: a pessoa conecta o Claude (ou outra IA que fale MCP) à Formateca e cadastra formatos conversando: manda o link, a IA confere, pergunta o que faltar e cadastra.
Depende de: fases 1 a 5. Especificação: spec/mcp.md.

## Onda 6.1: MCP com token pessoal
Status: concluída (conferida pelo Claude em 18/12/2026): biblioteca `mcp` 2.3 (MCPServer), Streamable HTTP sem estado com respostas JSON e saída estruturada; 90 testes; um cliente MCP de verdade, pela rede, inicializou, listou as 3 ferramentas, conferiu, cadastrou e recusou o repetido na cópia de teste. Banco real na mudança 0005, sem token criado ainda.
Ler antes: spec/mcp.md; spec/telas.md ("3. Mandar formato", regras de negócio); spec/arquitetura.md (3, 5, 7, 10).
Escopo:
  Backend: criar `app/mcp/` (servidor, ferramentas, acesso por token), `app/ferramentas/token_mcp.py`, `migracoes/versoes/0005_token_mcp.py`; alterar `app/main.py` (montar o MCP e o lifespan); `testes/`.
  Frontend: nenhum.
  Não tocar: regras de `app/formatos/` (só reaproveitar).
Tarefas:
1. Instalar a biblioteca `mcp` pelo uv.
2. Tabela `token_mcp` e mudança 0005 (sem mexer nas tabelas existentes).
3. Comando `token_mcp`: criar (mostra o token uma vez) e revogar os tokens de uma pessoa pelo email.
4. Acesso: `Authorization: Bearer` conferido pelo hash; 401 no formato único de erro sem token válido; registra o último uso.
5. Ferramentas `cadastrar_formato`, `conferir_link`, `listar_formatos` e as instruções para a IA, chamando as regras de `app/formatos/`.
6. Testes: sem token 401; token revogado 401; cadastrar com sucesso aparece na biblioteca como mandado pela dona do token; link inválido e repetido viram mensagens claras; listar com filtros.
7. Conferir com um cliente MCP de verdade (Claude Code) contra a cópia de teste; religar o backend de verdade.
Aceite técnico: pytest passa; um cliente MCP lista as três ferramentas e cadastra um formato na cópia de teste; os dados do app continuam lá.

## Onda 6.2: Tela "Conectar IA"
Status: concluída (conferida pelo Claude em 18/12/2026): 94 testes; na cópia de teste, revogar, criar, copiar o texto e usar o token copiado no MCP funcionaram; banco real na mudança 0006, sem token criado. Aguardando o teste da pessoa.
Ler antes: spec/mcp.md ("Tela Conectar IA"); spec/visual.md (Componentes, Janela de confirmação, Navegação).
Escopo:
  Backend: `app/mcp/` (rotas do token), `migracoes/versoes/0006_um_token_por_pessoa.py`, `app/configuracao.py` (endereço do MCP), `app/ferramentas/token_mcp.py` (respeitar um por pessoa), `app/main.py` (registrar rotas); `testes/`.
  Frontend: `src/api/mcp.ts`, `src/telas/ConectarIA`, `src/rotas.tsx`, `src/componentes/MenuConta` e `src/componentes/BarraLateral` (item novo).
Tarefas:
1. Mudança 0006 (pessoa única em `token_mcp`, mantendo o mais novo se houver repetido).
2. Operações GET, POST e DELETE `/api/mcp/token` com sessão; 409 `token_ja_existe`.
3. Tela "Conectar IA" com os quatro estados de spec/mcp.md, o texto pronto para colar e o botão "Copiar texto".
4. Itens de navegação; testes; conferir na cópia de teste e no 5190.
