# Fase 1: Esqueleto

Objetivo: a pessoa cria o primeiro acesso, entra e sai, manda um formato e o vê na Biblioteca, e cadastra outra pessoa da equipe, que entra com o próprio email e senha.
Depende de: nenhuma

Regras que valem para todas as ondas desta fase (e das seguintes):
* Ferramentas sempre pelo caminho completo (`%USERPROFILE%\.local\bin\uv.exe`, `%USERPROFILE%\.local\python313\python.exe`, `%USERPROFILE%\.local\nodejs\node.exe`), conforme spec/arquitetura.md, seção 10 (ajustada na onda 1.1 por causa do Controle Inteligente de Aplicativos e da porta 5173 ocupada).
* O banco nunca é apagado nem recriado. Toda mudança de tabela é um arquivo novo em `backend/migracoes/versoes/`, com `downgrade`, aplicado pelo próprio backend ao iniciar.
* Nenhuma cor, fonte ou medida solta: tudo vem de `frontend/src/tema/variaveis.css`.
* Textos das telas exatamente como em spec/visual.md.
* Ao terminar, o app fica ligado (backend em 127.0.0.1:8000 e frontend em 127.0.0.1:5190) e a pessoa recebe só o endereço http://localhost:5190.

## Onda 1.1: Primeiro acesso e entrar
Status: concluída (aprovada pela pessoa em 18/12/2026)
Objetivo: a pessoa abre o app pela primeira vez, cria o primeiro acesso, entra e sai com email e senha.
Depende de: nenhuma
Ler antes:
* spec/arquitetura.md: "Decisões" 1 (Separação), 2 (Stack), 3 (Autenticação e autorização), 4 (Proteção de dados), 5 (Evolução do banco), 6 (Organização interna), 7 (Contrato da API, operações 1 a 5 e formato de erro), 9 (Segredos), 10 (Execução local), 11 (Visual: variáveis, tema, fonte, ícones).
* spec/usuarios.md inteiro.
* spec/telas.md: "1. Entrar", "Fluxo de primeiro acesso", "Regras de negócio" (linha "Usar qualquer tela, exceto Entrar, sem estar autenticado"), "Implicações técnicas" (primeira linha).
* spec/visual.md: "Telas > Entrar"; "Componentes" (Botões; Campos e formulários); "Estilo" inteiro (paletas, fontes, cantos, espaçamento, movimento); "Escala"; "Textos do app"; "Acessibilidade"; "Implicações técnicas" (Variáveis num lugar só).
* spec/dados.md: "Pessoa", "Dados sensíveis".
Escopo:
  Backend: criar `backend/` (pyproject.toml, .python-version, alembic.ini, .env, .env.example, .gitignore), `backend/migracoes/` (env.py e versoes/0001_pessoa.py), `backend/app/` (main.py, configuracao.py, banco.py, seguranca.py, erros.py, copia_seguranca.py), `backend/app/acesso/`, `backend/testes/`.
  Frontend: criar `frontend/` (index.html, vite.config.ts, package.json), `src/main.tsx`, `src/rotas.tsx`, `src/tema/`, `src/api/cliente.ts`, `src/api/acesso.ts`, `src/estado/sessao`, `src/componentes/` (Botao, Campo), `src/telas/Entrar`, `src/telas/Biblioteca` (provisória).
  Dados: Pessoa (tabela `pessoa`).
  Não tocar: `app/pessoas/`, `app/formatos/`, `app/colecao/`, `app/importacao/`, `app/ferramentas/` (ainda não existem); nenhuma tela além de Entrar e da Biblioteca provisória.
Tarefas:
1. Preparar o computador conforme spec/arquitetura.md, seção 10, sem pedir nada à pessoa:
   1.1 Conferir uv em `%USERPROFILE%\.local\bin\uv.exe`; se faltar, instalar pelo instalador oficial (pasta do usuário).
   1.2 `uv python install 3.13`.
   1.3 Conferir Node 20.19 ou mais novo; se faltar, baixar o .zip oficial LTS para Windows x64 de nodejs.org/dist, conferir pelo SHASUMS256.txt e descompactar em `%LOCALAPPDATA%\Programs\nodejs`.
2. Criar a base do backend:
   2.1 `backend/pyproject.toml` com fastapi[standard], sqlmodel, alembic, pwdlib[argon2], pyjwt, pydantic-settings e pytest; `.python-version` 3.13; `uv sync`.
   2.2 `app/configuracao.py` (pydantic-settings lendo `backend/.env`: FORMATECA_CHAVE_SESSAO, FORMATECA_CAMINHO_BANCO, FORMATECA_DIAS_SESSAO, FORMATECA_COOKIE_SEGURO); recusa iniciar se a chave faltar ou for curta, dizendo o que falta.
   2.3 `backend/.env` com a chave gerada por `secrets.token_hex(32)` (gravada direto no arquivo, sem mostrar); `backend/.env.example` com os mesmos nomes e valores de exemplo; `backend/.gitignore` com `.env` e `dados/`.
   2.4 `app/banco.py`: conexão SQLite em `dados/formateca.db`, `PRAGMA foreign_keys=ON` e modo WAL em toda conexão, sessão por pedido.
   2.5 `app/erros.py`: formato único `{codigo, mensagem, detalhes}`; erros de validação viram `campo_invalido` com o nome do campo.
   2.6 `app/copia_seguranca.py`: cópia com a função `backup` do sqlite3 em `dados/copias/formateca-AAAA-MM-DD_HHMMSS.db`, guardando só as 30 mais recentes.
   2.7 `alembic.ini` e `migracoes/env.py` com `render_as_batch=True`; `app/main.py` com `lifespan` que faz a cópia de segurança (se o banco existir) e depois `alembic upgrade head`, e só então responde; cabeçalhos `X-Content-Type-Options: nosniff` e `Cache-Control: no-store` em toda resposta da API; nada de `create_all`.
3. Pessoa e segurança:
   3.1 `app/acesso/modelos.py` com a tabela `pessoa` (id, nome até 80, email até 254 único e minúsculo, senha_hash, cadastrada_em em UTC) e `migracoes/versoes/0001_pessoa.py` com `downgrade`. O arquivo do banco é criado pelo próprio app na primeira execução.
   3.2 `app/seguranca.py`: hash e conferência com Argon2 (pwdlib), hash falso para emails inexistentes, token JWT HS256 com `sub`, emissão e validade de 30 dias, cookie `formateca_sessao` (HttpOnly, SameSite=Strict, Path=/api, Secure pela configuração) e dependência `pessoa_atual` (APIKeyCookie) que responde 401 para cookie ausente, inválido, vencido ou pessoa inexistente. Verifica a regra "Usar qualquer tela, exceto Entrar, sem estar autenticado".
4. Assunto `app/acesso/` (rotas.py, regras.py, dados.py, esquemas.py; esquemas de saída sem senha):
   4.1 Operação 1, `GET /api/inicio`: devolve `{precisa_primeiro_acesso}`.
   4.2 Operação 2, `POST /api/inicio/primeira-pessoa`: regra "cadastrar a primeira pessoa só enquanto não existe ninguém" (spec/telas.md, Implicações técnicas), conferida e gravada na mesma transação com `BEGIN IMMEDIATE`, 409 `ja_existe_pessoa`; email válido e minúsculo; senha de 8 a 128; nome de 1 a 80; devolve 201 com a pessoa e o cookie. (A importação da planilha entra nesta operação na onda 2.1.)
   4.3 Operação 3, `POST /api/sessao`: 401 `credenciais_invalidas` genérico, conferindo contra o hash falso quando o email não existe.
   4.4 Operação 4, `GET /api/sessao`: devolve a pessoa atual e renova o cookie se ele tiver mais de 1 dia.
   4.5 Operação 5, `DELETE /api/sessao`: 204 e cookie apagado.
5. Testes em `backend/testes/`: primeira pessoa criada uma vez e recusada na segunda (409); entrar com senha errada e com email inexistente (401 igual); sessão válida e sair; um teste que percorre todas as rotas do app e confirma 401 sem sessão, exceto `GET /api/inicio`, `POST /api/inicio/primeira-pessoa` e `POST /api/sessao` (esse teste continua valendo para as rotas das próximas ondas).
6. Criar a base do frontend:
   6.1 Projeto Vite com React 19 e TypeScript em `frontend/`; `vite.config.ts` repassando `/api` para `http://127.0.0.1:8000`; instalar react-router, @fontsource-variable/inter e @tabler/icons-react; Inter importada em `main.tsx`.
   6.2 `src/tema/variaveis.css` com todas as variáveis de spec/visual.md (as duas paletas em `[data-tema="escuro"]` e `[data-tema="claro"]`, fonte, tamanhos de texto, espaçamentos, cantos, sombras, alturas de 44 px, largura da barra lateral 248 px, coluna mínima 340 px, cartão até 540 px, durações de movimento, pontos de troca 720 e 1024 px anotados) e `src/tema/base.css` (fundo, texto, foco de 2 px na cor principal, `prefers-reduced-motion`).
   6.3 `index.html` com o script curto que aplica `data-tema` (escuro por padrão) e a `theme-color` antes da primeira pintura.
   6.4 `src/api/cliente.ts` (fetch com cookie, só JSON, lê `{codigo, mensagem, detalhes}`, avisa a sessão em caso de 401) e `src/api/acesso.ts` (operações 1 a 5).
   6.5 `src/estado/sessao` (chama `GET /api/sessao` ao abrir; guarda a pessoa; ao receber 401 depois de ter tido sessão, leva a Entrar com "Sua sessão terminou. Entre de novo.") e `src/rotas.tsx` com `/entrar` e `/` protegida.
7. Componentes e telas:
   7.1 `src/componentes/Botao` (principal, secundário, de texto; estado ocupado com indicador girando e texto no gerúndio; encolhimento ao toque) e `src/componentes/Campo` (rótulo visível, ajuda, erro com ícone e borda de 2 px, ligado ao campo para leitor de tela, botão interno "Mostrar"/"Ocultar").
   7.2 `src/telas/Entrar`: arrumação de spec/visual.md (coluna de até 400 px, "Formateca" 28 px, título, Email, Senha, botão "Entrar"); modo primeiro acesso quando `precisa_primeiro_acesso` ("Boas-vindas à Formateca", Nome, Email, Senha com ajuda, "Criar acesso e entrar"); mensagens "Digite o seu email.", "Digite a sua senha.", "Email ou senha não conferem. Confira e tente de novo.", "A senha precisa ter pelo menos 8 caracteres."; botão "Entrando…" sem aceitar segundo toque; teclados de email e senha.
   7.3 `src/telas/Biblioteca` provisória: título "Biblioteca", o nome da pessoa e um botão "Sair" (operação 5). É trocada pela Biblioteca real na onda 1.2.
8. Ligar e entregar: iniciar backend e frontend em segundo plano conforme spec/arquitetura.md, seção 10.4; conferir que `backend/dados/formateca.db` nasceu e que um segundo início criou uma cópia em `dados/copias/`; entregar http://localhost:5190.
Aceite técnico:
* `uv run pytest` passa; o backend sobe sem erro e cria o banco sozinho; ao reiniciar, uma cópia aparece em `backend/dados/copias/`.
* `GET /api/inicio` responde; criar a primeira pessoa duas vezes dá 409 na segunda; nenhuma resposta traz `senha_hash`.
* A tela Entrar carrega sem erro no console, nos dois modos.
* Captura de tela no modo celular (390 px) e no computador (1280 px): arrumação, botão principal, cores da paleta escura e fonte Inter conferem com spec/visual.md, "Telas > Entrar". No máximo 3 rodadas de ajuste.
* `backend/.env` existe com a chave e não aparece em nenhum arquivo de código; `.env.example` sem a chave real.
Entrega: o app abre no navegador, cria o primeiro acesso, entra, mantém a pessoa entrada ao reabrir e sai.
Teste da pessoa:
1. Abra http://localhost:5190.
2. Deve aparecer "Boas-vindas à Formateca" com os campos Nome, Email e Senha.
3. Tente criar o acesso com uma senha de 5 letras: deve aparecer "A senha precisa ter pelo menos 8 caracteres."
4. Preencha o seu nome, email e uma senha de 8 ou mais caracteres e toque em "Criar acesso e entrar": deve abrir a página "Biblioteca" com o seu nome.
5. Feche a aba e abra o endereço de novo: você continua dentro.
6. Toque em "Sair": volta para a tela "Entrar" (agora sem o "Boas-vindas").
7. Tente entrar com a senha errada: deve aparecer "Email ou senha não conferem. Confira e tente de novo."
8. Entre com a senha certa: volta para a Biblioteca.

## Onda 1.2: Mandar formato e ver na biblioteca
Status: concluída (aprovada pela pessoa em 18/12/2026)
Objetivo: a pessoa manda um formato com link, nome e facilidade e o vê como cartão na Biblioteca.
Depende de: 1.1
Ler antes:
* spec/telas.md: "2. Biblioteca", "3. Mandar formato", "Regras de negócio" (as três linhas de Mandar formato), "Implicações técnicas" (listar e mandar formatos).
* spec/visual.md: "Telas > Biblioteca"; "Telas > Mandar formato" (arrumação, ação principal, validação); "Componentes" (Botões; Campos e formulários, incluindo Escolha de facilidade; Cartão de formato; Selo de facilidade; Avisos de sucesso e erro; Aviso no lugar; Estado do vídeo no cartão; Esqueletos e estados vazios); "Textos do app".
* spec/dados.md: "Formato", "Relacionamentos".
* spec/arquitetura.md: 5 (Evolução do banco, tabela `formato` e índice), 7 (formato devolvido, operações 8 e 11, "Regra do link"), 11 (Visual: Radix Toast, Lista de cartões).
Escopo:
  Backend: criar `app/formatos/` (incluindo `link_instagram.py`) e `migracoes/versoes/0002_formato.py`; alterar `app/main.py` só para registrar as rotas; `testes/`.
  Frontend: `src/api/formatos.ts`, `src/estado/avisos`, `src/componentes/` (AvisoFlutuante, AvisoNoLugar, Esqueleto, EstadoVazio, SeloFacilidade, CartaoFormato, ListaCartoes, EscolhaFacilidade), `src/telas/Biblioteca` (troca a provisória), `src/telas/MandarFormato`, `src/rotas.tsx`.
  Dados: Formato (tabela `formato`).
  Não tocar: `app/acesso/`, `app/seguranca.py`, `src/telas/Entrar`; nada de coleção, edição, apagar ou player do Instagram.
Tarefas:
1. Dados: `app/formatos/modelos.py` com a tabela `formato` (id, codigo_instagram único, tipo_link `p` ou `reel`, link normalizado, nome até 150, facilidade `facil`/`media`/`dificil`, mandado_por_id ligado a `pessoa`, mandado_em UTC, editado_em UTC opcional) e `migracoes/versoes/0002_formato.py` com índice em `mandado_em` e `downgrade`. A tabela `pessoa` e seus dados ficam intactos.
2. `app/formatos/link_instagram.py`: validar e normalizar conforme "Regra do link" de spec/arquitetura.md (instagram.com, www., m., instagr.am, com ou sem https, com ou sem perfil, /p/, /reel/, /reels/, /tv/, ignora `?` e `#`, normaliza para `https://www.instagram.com/{p|reel}/{código}/`, recusa /share/), devolvendo código, tipo, link normalizado e endereço de incorporação; testes com os exemplos de spec/importacao.md.
3. Assunto `app/formatos/` (rotas.py, regras.py, dados.py, esquemas.py):
   3.1 Operação 11, `POST /api/formatos`: regras "Mandar formato sem link, nome ou facilidade" (campo_invalido), "Mandar link que não seja de um conteúdo do Instagram" (422 `link_invalido`) e "Mandar um link que já está na biblioteca" (409 `link_repetido` com `{formato_id, nome}`, comparando pelo código do post); nome de 1 a 150; grava quem mandou (pessoa_atual) e quando; devolve 201 com o formato.
   3.2 Operação 8, `GET /api/formatos`: `{total, formatos}` do mais novo para o mais antigo, cada um com `{id, nome, facilidade, link, incorporacao, mandado_por: {id, nome}, mandado_em, editado_em}` (o campo `na_minha_colecao` entra na onda 3.1).
   3.3 Testes das duas operações, incluindo as três regras e o 401 sem sessão.
4. Peças comuns do frontend: `src/api/formatos.ts`; instalar `radix-ui`; `src/estado/avisos` com `src/componentes/AvisoFlutuante` (Radix Toast; superfície elevada, ícone, 5 s, pausa com mouse ou foco, anunciado sem roubar o foco, posição acima da barra no celular e no centro embaixo no computador); `src/componentes/AvisoNoLugar`, `Esqueleto` e `EstadoVazio`.
5. Cartões: `src/componentes/SeloFacilidade` (pílula com medidor de 1 a 3 barrinhas); `src/componentes/CartaoFormato` (cabeçalho com nome inteiro de 18 px, linha 2 com selo e "Ana · 12 dez." pelo primeiro nome e `Intl.DateTimeFormat` pt-BR; bloco com título para leitor de tela; espaço do vídeo reservado num bloco 4:5 na superfície elevada com o botão secundário "Abrir no Instagram", provisório até a onda 2.2); `src/componentes/ListaCartoes` (grade `auto-fill` com mínimo de 340 px, uma coluna até 540 px no celular, 2 colunas a partir de 720 px, 24 px entre cartões, 2 cartões-esqueleto, estado vazio e erro).
6. `src/telas/Biblioteca`: topo fixo de 56 px com "Biblioteca" e "N formatos" em números tabulares; lista de cartões; tela vazia ("A biblioteca está vazia", texto e botão "Mandar formato"); erro "Não deu para carregar a biblioteca. Confira a internet e tente de novo." com "Tentar de novo"; provisório até a onda 1.3: botões "Mandar formato" e "Sair" no topo.
7. Mandar formato:
   7.1 `src/componentes/EscolhaFacilidade` (rádios nativos, "Fácil", "Média", "Difícil", medidor, ícone de confirmado na marcada, nenhuma marcada de início, setas do teclado).
   7.2 `src/telas/MandarFormato` em `/mandar`, modo novo: barra do topo com "Cancelar" (volta para a Biblioteca, sem confirmação nesta onda) e título "Mandar formato"; campos Link do Instagram, Nome do formato e Facilidade com as ajudas; teclados de endereço e de texto.
   7.3 Validação ao tocar em "Mandar formato", com as mensagens de spec/visual.md: link vazio, link que não é do Instagram, link repetido ("Esse formato já está na biblioteca com o nome "…"." , sem o link "Ver na biblioteca", que entra na onda 4.2), nome vazio, facilidade sem escolha; foco no primeiro campo com erro; botão "Mandando…" sem segundo toque; falha ao salvar como aviso no lugar acima do botão, com os campos preenchidos.
   7.4 Depois de salvar: volta à Biblioteca no topo, com o cartão novo em primeiro e o aviso "Formato mandado para a biblioteca".
8. Ligar e conferir: reiniciar o backend (a cópia de segurança e a mudança 0002 rodam sozinhas), conferir que a pessoa da onda 1.1 continua entrando, e entregar o endereço.
Aceite técnico:
* `uv run pytest` passa; o backend sobe sem erro e aplica a 0002; a pessoa criada na onda 1.1 continua no banco.
* `POST /api/formatos` responde 201, 422 `link_invalido` e 409 `link_repetido` nos casos certos; `GET /api/formatos` devolve a lista em ordem.
* Biblioteca e Mandar formato carregam sem erro no console.
* Capturas no celular (390 px) e no computador (1280 px): cartão, selo, contagem, formulário, botão principal, cores e fontes conferem com spec/visual.md ("Telas > Biblioteca", "Telas > Mandar formato", "Cartão de formato"). No máximo 3 rodadas de ajuste.
Entrega: a Biblioteca mostra os formatos mandados em cartões, do mais novo para o mais antigo, e a tela Mandar formato cadastra formatos novos com as regras de link.
Teste da pessoa:
1. Abra http://localhost:5190 e entre.
2. Na Biblioteca vazia, toque em "Mandar formato".
3. Toque em "Mandar formato" sem preencher nada: devem aparecer "Cole o link do post ou reel do Instagram.", "Dê um nome ao formato." e "Escolha a facilidade de reproduzir."
4. Cole "https://www.google.com" no link, preencha o resto e toque em "Mandar formato": deve aparecer "Esse link não é de um post ou reel do Instagram. Copie o link pelo botão compartilhar do post."
5. Cole um link de reel do Instagram (por exemplo https://www.instagram.com/reel/ABC123xyz/), dê um nome, escolha "Fácil" e toque em "Mandar formato": você volta à Biblioteca, o cartão aparece em primeiro com o nome, "Fácil" e o seu nome, e o aviso "Formato mandado para a biblioteca".
6. Mande de novo o mesmo link com outro nome: deve aparecer "Esse formato já está na biblioteca com o nome "…"." com o nome do primeiro.

## Onda 1.3: Barras de navegação e Equipe
Status: concluída (aprovada pela pessoa em 18/12/2026, com os ajustes da revisão 3 de spec/visual.md)
Objetivo: o app ganha as barras de navegação e o menu da conta, e a pessoa cadastra outra pessoa da equipe, que entra com o próprio acesso.
Depende de: 1.2
Ler antes:
* spec/telas.md: "5. Equipe", "Fluxo de primeiro acesso" (passos 3 e 4), "Regras de negócio" (linha "Cadastrar um email que já tem acesso").
* spec/usuarios.md: "Quem administra", "Forma de entrada".
* spec/visual.md: "Navegação" inteira; "Telas > Equipe"; "Telas > Biblioteca" (tela vazia, link "Cadastrar a equipe"); "Componentes" (Linha de pessoa; Folha inferior; Barra de navegação; Botões de ícone); "Estilo" (Padrão e troca de tema); "Acessibilidade" (foco ao trocar de tela).
* spec/arquitetura.md: 7 (operações 6 e 7), 10.7 (testar os tipos de usuário), 11 (Tema; Radix Dialog).
Escopo:
  Backend: criar `app/pessoas/`; alterar `app/main.py` só para registrar as rotas; `testes/`.
  Frontend: `src/api/pessoas.ts`, `src/estado/tema`, `src/componentes/` (FolhaInferior, Casca, BarraInferior, BarraLateral, TopoTela, MenuConta, LinhaPessoa), `src/telas/Equipe`, `src/telas/Biblioteca` e `src/telas/MandarFormato` (só para encaixar na casca e tirar os botões provisórios), `src/rotas.tsx`.
  Dados: nenhuma entidade nova (usa Pessoa).
  Não tocar: `app/acesso/` (reaproveitar o hash de `app/seguranca.py`), `app/formatos/`, `src/telas/Entrar`, regras e componentes de cartão.
Tarefas:
1. Assunto `app/pessoas/` (rotas.py, regras.py, dados.py, esquemas.py, sem senha na saída):
   1.1 Operação 6, `GET /api/pessoas`: lista `{id, nome, email}` em ordem alfabética, com sessão.
   1.2 Operação 7, `POST /api/pessoas`: regra "Cadastrar um email que já tem acesso" (409 `email_ja_cadastrado`, comparando o email em minúsculas); email válido; senha de 8 a 128; nome de 1 a 80; 201 com a pessoa.
   1.3 Testes: cadastrar, repetir o email (409), senha curta, 401 sem sessão.
2. `src/estado/tema` (lê e grava a escolha no aparelho, troca `data-tema` e `theme-color` sem passar pela API) e `src/componentes/FolhaInferior` (Radix Dialog: folha que sobe de baixo no celular, com alça, fecha arrastando, tocando fora ou em "Fechar"; janela no centro no computador).
3. Casca:
   3.1 `src/componentes/BarraInferior` (celular, menos de 1024 px): "Biblioteca" e "Mandar" (pílula de 56 x 32 px na cor principal) nesta onda; "Coleção" entra na onda 3.2. Item ativo com ícone preenchido; tocar no item ativo volta a lista para o topo; área segura do aparelho.
   3.2 `src/componentes/BarraLateral` (1024 px ou mais, 248 px): "Formateca", "Mandar formato", "Biblioteca", "Equipe" ("Minha coleção" entra na onda 3.2); no pé, seletor de tema Escuro / Claro e o nome da pessoa com "Sair".
   3.3 `src/componentes/TopoTela` (título, texto secundário, botão da conta de 44 x 44 px com as iniciais, só no celular) e `src/componentes/MenuConta` (folha com nome e email, "Equipe", "Tema" e "Sair", operação 5).
   3.4 `src/componentes/Casca`, envolvendo as telas autenticadas; foco no título ao trocar de tela; sem barra inferior em Mandar formato.
4. Encaixar Biblioteca e Mandar formato na casca e remover os botões provisórios do topo da Biblioteca; acrescentar o link secundário "Cadastrar a equipe" na Biblioteca vazia.
5. Tela Equipe em `/equipe`: `src/api/pessoas.ts`; `src/componentes/LinhaPessoa` (64 px, iniciais de 40 px, nome, email, etiqueta "Você"); `src/telas/Equipe` com seta "Voltar" no celular, título "Equipe", "Todo mundo aqui vê e mexe na biblioteca.", botão "Cadastrar pessoa" (largura total no celular, à direita do título no computador), 3 linhas-esqueleto, texto "Só você por enquanto. Cadastre a equipe para todo mundo mandar formatos." quando só há uma pessoa.
6. Cadastrar pessoa: folha (celular) ou janela de 480 px (computador) com Nome, Email e Senha inicial (ajuda "Pelo menos 8 caracteres. Passe para a pessoa junto com o email."), botões "Cadastrar pessoa" e "Cancelar"; erros "Esse email já tem acesso à Formateca." embaixo do Email (regra "Cadastrar um email que já tem acesso"), "Digite um email válido, como nome@exemplo.com.", "A senha precisa ter pelo menos 8 caracteres.", falha geral "Não deu para cadastrar agora. Confira a internet e tente de novo."; ao terminar, a folha fecha, a pessoa aparece na lista e o aviso diz "[Nome] foi cadastrada. Passe para ela o email e a senha inicial."
7. Ligar e conferir: reiniciar, cadastrar uma segunda pessoa de teste e entrar com ela numa janela anônima (é assim que a pessoa testa com duas contas no próprio computador); entregar o endereço.
Aceite técnico:
* `uv run pytest` passa, inclusive o teste de 401 em todas as rotas com as rotas novas.
* `GET /api/pessoas` e `POST /api/pessoas` respondem; o 409 de email repetido funciona; nenhuma resposta traz senha.
* Formatos e pessoas das ondas anteriores continuam lá.
* Sem erro no console em Biblioteca, Mandar formato e Equipe.
* Capturas no celular (390 px, com a folha do menu da conta aberta) e no computador (1280 px, com a barra lateral), nos temas escuro e claro: barra inferior, barra lateral, Equipe e folha conferem com spec/visual.md ("Navegação", "Telas > Equipe", "Barra de navegação", "Folha inferior"). No máximo 3 rodadas de ajuste.
Entrega: o app tem barra inferior no celular, barra lateral no computador, menu da conta com tema e Sair, e a tela Equipe que cadastra pessoas.
Teste da pessoa:
1. Abra http://localhost:5190 e entre.
2. No celular (F12 e depois Ctrl+Shift+M, escolha um iPhone ou Pixel): embaixo aparecem "Biblioteca" e "Mandar"; no topo, um círculo com as suas iniciais.
3. Toque no círculo, depois em "Tema" e em "Claro": o app fica claro. Volte para "Escuro".
4. No menu, toque em "Equipe" e depois em "Cadastrar pessoa". Cadastre uma pessoa de teste com nome, email e senha inicial: deve aparecer "[Nome] foi cadastrada. Passe para ela o email e a senha inicial." e ela entra na lista.
5. Tente cadastrar outra pessoa com o mesmo email: deve aparecer "Esse email já tem acesso à Formateca."
6. Abra uma janela anônima (Ctrl+Shift+N), entre em http://localhost:5190 com o email e a senha da pessoa de teste: ela cai na Biblioteca e vê os mesmos formatos.
7. Saia do modo celular (Ctrl+Shift+M de novo): aparece a barra lateral à esquerda, com "Mandar formato", "Biblioteca", "Equipe", o tema e "Sair".
