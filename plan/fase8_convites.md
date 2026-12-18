# Fase 8: Convite por link

Pedido da pessoa em 18/12/2026: "na parte da equipe, eu não posso criar uma senha pra pessoa, precisa gerar um link que é a autorização que a pessoa tem de criar uma conta; ele só funciona uma vez". Especificação: spec/telas.md (Equipe e Criar conta pelo convite), spec/dados.md (Convite), spec/arquitetura.md (operações 7, 7a e 7b), spec/visual.md (revisão 10).

O que a pessoa consegue fazer ao final: gerar na Equipe um link de convite, mandar para alguém, e essa pessoa criar a própria conta pelo link, que depois disso não funciona mais.

## Onda 8.4: A IA edita formatos pelo MCP
Status: concluída (conferida pelo Claude em 18/12/2026): 103 testes (2 novos da edição pelo MCP); texto para colar na IA com o passo de editar; backend religado. Junto, a pedido da pessoa: o nome do formato da frente colado embaixo do painel, conferido em 1366 e 390 px; 5190 religado com a versão nova. Aguardando o teste da pessoa.
Pedido da pessoa em 18/12/2026: "a IA pode editar, libera isso também". Especificação: spec/mcp.md (`editar_formato`). Backend (`app/mcp/servidor.py`) e o texto para colar na IA (`frontend/src/api/mcp.ts`).
Tarefas:
1. Ferramenta `editar_formato(id, nome?, facilidade?, link?)` reaproveitando a regra de editar; instruções para a IA confirmar com a pessoa.
2. Testes: edita só o que veio; link repetido e formato inexistente viram mensagens claras; quem mandou não muda.
3. Texto para colar na IA menciona a edição; religar o backend e conferir.

## Onda 8.3: Identidade visual
Status: concluída (conferida pelo Claude em 18/12/2026): logo horizontal na barra de cima (1366 px) e no topo do celular (390 px), logo vertical na tela Entrar; favicon, ícones e manifest respondendo; tsc sem erro; 5190 religado com a versão nova. Ajuste seguinte, aprovado pela pessoa: tela de entrada maior no computador e sem o título "Entrar" (spec/visual.md, revisão 14).
Pedido da pessoa em 18/12/2026: "a identidade visual do nosso app tá pronta; reflita isso em todo app, no menu, nas partes que precisa". Especificação: spec/visual.md, revisão 13. Só frontend: `public/marca`, favicons e manifest em `public/`, `componentes/Logo`, `BarraTopo`, `TopoTela`, `telas/Entrar`, `telas/CriarConta`, `telas/SemConexao`, `index.html`.
Tarefas:
1. Copiar do pacote da marca os vetores e os favicons.
2. Logo horizontal na barra de cima e no topo do celular; logo vertical nas telas Entrar, Criar conta e Sem conexão.
3. Favicon, ícone da tela inicial e manifest do app instalado.
4. Conferir em 1366 e 390 px; religar e conferir o 5190.

## Onda 8.2: Nome do formato sugere os que já existem
Status: concluída (conferida pelo Claude em 18/12/2026): na cópia de teste, em 1366 e 390 px, a lista aparece ao tocar, filtra ao digitar ("talk" mostrou os 4 "Talking head"), o toque e o teclado (setas e Enter) escolhem, e o Esc fecha só a lista; tsc sem erro; 5190 religado com a versão nova. Aguardando o teste da pessoa.
Pedido da pessoa em 18/12/2026: "no nome do formato, quando clicar, tem que aparecer os que já tem como opção; se não tiver, aí escreve um novo". Especificação: spec/visual.md, revisão 11. Só frontend (`componentes/Campo`, `telas/MandarFormato`); os nomes vêm da lista de formatos que a API já devolve.
Tarefas:
1. Campo com sugestões (caixa de combinação acessível: lista embaixo, filtro sem maiúsculas e acentos, setas, Enter, Esc).
2. Mandar e Editar formato passam os nomes já usados, sem repetir.
3. Conferir no navegador em 1366 e 390 px; religar e conferir o 5190.

## Onda 8.1: Convite de uso único
Status: concluída (conferida pelo Claude em 18/12/2026): 101 testes (8 novos do convite, inclusive quatro envios ao mesmo tempo criando uma conta só); na cópia de teste, gerar o link na Equipe, abrir sem sessão no celular, criar a conta e cair na Biblioteca, e o mesmo link depois mostrando "Convite indisponível"; banco real na mudança 0007 com os 74 formatos; 5190 religado com a versão nova. Aguardando o teste da pessoa.
Escopo: backend (`app/convites`, migração 0007, saída do `POST /api/pessoas`) e frontend (`telas/Equipe`, nova tela `telas/CriarConta`, rota `/convite/:codigo`).
Tarefas:
1. Tabela `convite` (hash do código único, quem convidou, quando foi gerado, quando foi usado, conta criada) na migração 0007.
2. `POST /api/convites` (com sessão), `GET /api/convites/{codigo}` e `POST /api/convites/{codigo}/conta` (públicas), com as regras de spec/arquitetura.md; sai o `POST /api/pessoas`.
3. Testes: gerar, conferir, criar conta e entrar; segundo uso recusado; email repetido; código inventado; campos inválidos; o banco não guarda o código; as duas rotas novas entram na lista de rotas públicas.
4. Equipe: "Convidar pessoa" com "Gerar link", "Copiar link" e "Gerar outro link".
5. Tela Criar conta pelo convite em `/convite/:codigo`, com o estado de convite indisponível.
6. Conferir na cópia de teste (gerar, criar conta, tentar de novo com o mesmo link) em 1366 e 390 px; religar e conferir o 5190.
