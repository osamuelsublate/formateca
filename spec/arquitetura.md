# Arquitetura e segurança

Documento da etapa 6. Decide como a Formateca é construída por dentro. A pessoa não precisa ler nada além do resumo.

## Resumo para quem não é técnico

A Formateca vai ter duas partes que conversam entre si: a tela que você vê no navegador e um "cérebro" que guarda os dados e confere todas as regras (quem pode entrar, link repetido, coleção só sua). Tudo fica num único arquivo de dados no seu computador, e o app faz sozinho uma cópia de segurança dele toda vez que é iniciado. Os vídeos continuam vindo do Instagram pelo player oficial dele, que o app carrega só quando o cartão chega perto da tela e faz parar quando você dá play em outro; o Instagram não deixa mudar as cores do player nem dar pausa por fora, então em alguns casos raros o vídeo anterior pode continuar tocando até sair da tela. Você não instala nem inicia nada: o Claude prepara o computador, liga o app e te passa o endereço para abrir no navegador, inclusive no modo celular. O app não usa nenhum serviço pago nem conta em outro site.

## Verificação de consistência

Cruzamento de spec/visao.md, spec/usuarios.md, spec/telas.md, spec/visual.md, spec/dados.md e spec/importacao.md.

### Contradições encontradas e corrigidas

| # | Contradição | Resolução | Arquivo corrigido |
|---|---|---|---|
| 1 | visao.md dizia "uso de uma pessoa só"; usuarios.md define uma equipe de até 20 pessoas. | Vale usuarios.md (a etapa 1 pedia para confirmar na etapa 2). | spec/visao.md (assumido) |
| 2 | visao.md dizia "computador como uso principal"; usuarios.md e visual.md dizem celular. | Vale celular como principal, computador também bem atendido. | spec/visao.md (assumido) |
| 3 | visual.md: depois do primeiro acesso "cai na Biblioteca vazia"; telas.md e dados.md: os 73 formatos da planilha entram logo depois do cadastro. | Vale a importação: cai na Biblioteca já preenchida. | spec/visual.md (assumido) |
| 4 | visual.md: fonte Inter "carregada do Google Fonts"; a cerca pede fontes pelo npm, sem depender de internet. | Inter pelo pacote Fontsource, servida pelo próprio app. | spec/visual.md (assumido) |
| 5 | visual.md: "carregar o script oficial de incorporação" (embed.js); a pesquisa mostrou que o script não dá controle de quando cada player carrega e descarrega. | Montar direto o quadro de incorporação que o próprio script monta (seção "Vídeo do Instagram"). | spec/visual.md (assumido) |
| 6 | visual.md: o link é conferido "assim que sai do campo", inclusive "link repetido"; telas.md não tinha essa operação. | Nova operação "conferir link"; a regra fica no backend. | spec/telas.md (assumido) |

### Lacunas resolvidas aqui (registradas como assumido)

* Campos usados pelas telas e ausentes nas entidades: nenhum. "Ana · 12 dez." usa o nome de quem mandou (só o primeiro nome) e a data em que foi mandado; "Na coleção" vem do Item da coleção; a ordem da coleção usa "quando foi guardado"; a etiqueta "Você" na Equipe compara com a pessoa autenticada.
* O erro "link repetido" com "Ver na biblioteca" precisa do identificador e do nome do formato que já tem o link: a API devolve os dois junto com o erro.
* "Formato apagado por alguém enquanto era editado": a API responde "formato não encontrado" ao abrir ou salvar a edição.
* Duração da sessão não estava definida: 30 dias, renovada sozinha enquanto a pessoa usa o app; depois disso aparece "Sua sessão terminou. Entre de novo."
* "Desfazer" depois de tirar da coleção: devolve o formato à coleção com a data de agora; na tela aberta, o cartão volta ao mesmo lugar; ao reabrir a coleção, ele aparece entre os guardados por último.
* Tamanhos máximos não definidos: nome do formato até 150 caracteres; nome da pessoa até 80; email até 254; senha de 8 a 128 caracteres. Email guardado em letras minúsculas, sem espaços nas pontas.
* Links do Instagram aceitos: /p/, /reel/, /reels/ e /tv/, com ou sem "www", "m." ou o nome do perfil antes, com ou sem parâmetros (como o "?igsh=" que o app do Instagram acrescenta). Links curtos do tipo /share/ não são aceitos na primeira versão (exigiriam o backend consultar o Instagram): caem na mensagem "Esse link não é de um post ou reel do Instagram…".
* Apagar um formato que outra pessoa já apagou: a API responde como se tivesse dado certo; o cartão some e aparece "Formato apagado".
* A Biblioteca vem inteira numa chamada só (dezenas a poucos milhares de formatos), sem paginação na primeira versão.
* Esquecer a senha: trocar senha está adiado; se alguém esquecer, o Claude redefine a senha por um comando de manutenção do backend, a pedido da pessoa (não é tela do app).
* Limite de tentativas de entrar: adiado para quando o app for publicado (na primeira versão ele só abre no próprio computador).

### Ações de tela e operações da API

Toda ação de tela tem operação, e toda operação tem tela que a usa (tabela em "Contrato da API"). Tema escuro/claro, "Colar", rolagem e destaque de cartão são só do navegador, sem operação. A importação da planilha não tem tela: roda dentro da operação "cadastrar a primeira pessoa".

### Como cada pessoa entra

Um tipo de usuário só (pessoa da equipe), sem administrador.

* Primeira pessoa: na primeira vez que a Formateca abre, a tela Entrar mostra "Boas-vindas à Formateca" e o cadastro de nome, email e senha. Isso só funciona enquanto não existe ninguém (regra no backend). Logo depois, a planilha é importada e ela entra na Biblioteca.
* Demais pessoas (pedido da pessoa em 18/12/2026, substitui o cadastro com senha inicial): qualquer pessoa da equipe gera na tela Equipe um **link de convite** (`/convite/{código}`), que manda por conta própria. Quem abre o link cria a própria conta (nome, email e senha) e já entra. O código tem 43 caracteres aleatórios (`secrets.token_urlsafe(32)`); o banco guarda só o hash SHA-256. O convite vale para uma conta só: a criação da conta e a marcação de "usado" acontecem na mesma transação, com trava de escrita, para dois envios ao mesmo tempo não criarem duas contas. Sem cadastro aberto.

### Itens "assumido" de etapas anteriores ainda não confirmados pela pessoa

Mantidos como estão, sem mudança técnica: solução atual (visao.md); qualquer pessoa cadastra outra e remover pessoas fica fora (usuarios.md); escala de até 20 pessoas (usuarios.md); importação com a primeira pessoa como "quem mandou", ordem da planilha e execução única automática (importacao.md); todos os itens da seção "Assumido" de visual.md (cor, sem logo, tema manual, colunas, cabeçalho do cartão, play do próprio player, um vídeo por vez, bloco 4:5, erro em 10 segundos, senha com 8 caracteres, sessão aberta no aparelho etc.).

## Pesquisa

Itens que a spec pede além de cadastrar, listar, editar e apagar:

1. Login com email e senha, sessão e "cada um só vê a própria coleção".
2. Evolução do banco a cada onda.
3. Vídeo do Instagram incorporado em cartões, vários na lista, carregando perto da tela e tocando um por vez (ponto de atenção).
4. Importação única dos 73 formatos da planilha.
5. Validação e normalização do link do Instagram (link repetido mesmo com /p/, /reel/, /reels/ e parâmetros diferentes).
6. Avisos flutuantes, janelas de confirmação, menus e folha inferior acessíveis.
7. Ícones com versão de contorno e preenchida.
8. Fonte Inter sem depender de internet.
9. Endereço próprio para cada tela e volta à mesma posição de rolagem.
10. Botão "Colar" (área de transferência).
11. Cópia de segurança do arquivo do banco.

Não pedem nada: busca, gráficos, calendário, PDF, upload de fotos, avisos agendados, IA, funcionar sem internet.

Buscas feitas: 7 na internet (documentação oficial do FastAPI duas vezes, documentação e blog da Meta sobre incorporação, formato dos links copiados do Instagram, comparação de bibliotecas de componentes), mais a leitura direta do script oficial embed.js e da página de incorporação do Instagram, e consultas aos registros do npm e do PyPI para conferir versões recentes e downloads. Itens marcados "sem pesquisa" foram decididos com conhecimento prévio, sem busca nesta etapa.

| Necessidade | Escolhida | Alternativas descartadas e motivo | Fonte |
|---|---|---|---|
| Base do backend | FastAPI 0.168 (`fastapi[standard]`, que já traz o servidor uvicorn, a validação de email e o cliente de testes) | Nenhuma: é a base da cerca. | https://fastapi.tiangolo.com/ |
| Banco | SQLite, um arquivo | TinyDB: os dados têm relacionamentos (Pessoa 1:N Formato; Pessoa N:N Formato pela coleção), então a cerca manda SQLite. | spec/dados.md; https://fastapi.tiangolo.com/tutorial/sql-databases/ |
| Acesso ao banco | SQLModel 0.0.51 | SQLAlchemy puro: funciona, mas a documentação do FastAPI recomenda SQLModel, que usa os mesmos modelos para banco e validação. | https://fastapi.tiangolo.com/tutorial/sql-databases/ |
| Evolução do banco | Alembic 1.20 | `create_all` do SQLModel: só cria tabelas novas, não muda as existentes. A documentação do FastAPI indica usar Alembic diretamente. | https://fastapi.tiangolo.com/tutorial/sql-databases/ ; https://alembic.sqlalchemy.org/en/latest/batch.html (sem pesquisa) |
| Senha guardada como hash | pwdlib com Argon2 (`pwdlib[argon2]`) | passlib: a documentação do FastAPI deixou de usar; fica só para ler hashes antigos, que aqui não existem. bcrypt: pwdlib também suporta, mas a recomendação atual é Argon2. | https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/ |
| Comprovante de sessão | PyJWT 2.15 (token assinado HS256) | Tabela de sessões no banco: daria para encerrar sessões à força, mas não é o caminho da documentação; fica registrado para a publicação. | https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/ |
| Segredos e configuração | pydantic-settings 2.16 lendo `backend/.env` | `os.environ` solto: sem validação nem valor padrão. | https://fastapi.tiangolo.com/advanced/settings/ (sem pesquisa) |
| Testes do backend | pytest 9 com o cliente de testes do FastAPI | Nenhuma: é o caminho da documentação. | https://fastapi.tiangolo.com/tutorial/testing/ (sem pesquisa) |
| Base do frontend | React 19 com Vite 8, em TypeScript | JavaScript puro: TypeScript (já vem no modelo do Vite) acusa erro de nome de campo antes de rodar, o que ajuda a manutenção. | https://vite.dev/guide/ (sem pesquisa) |
| Endereço por tela | React Router 8 | Nenhuma da base resolve rotas com voltar do navegador. | https://reactrouter.com/ (versão conferida no npm) |
| Busca de dados no frontend | `fetch` do navegador, numa camada `api/` própria | TanStack Query: ajuda em cache e atualização otimista, mas as listas recarregam ao abrir a tela e a única atualização otimista (botão da coleção) é simples; uma biblioteca a menos. | https://www.npmjs.com/package/@tanstack/react-query |
| Janelas, folha inferior, menu "Mais opções", aviso flutuante | Radix Primitives (pacote `radix-ui` 1.9): Dialog, DropdownMenu e Toast, sem estilo próprio | Base UI 1.10: equivalente e também ativo, mas menos usado (Radix Dialog sozinho tem cerca de 3 vezes mais downloads semanais). React Aria: mais pesado. `<dialog>` nativo: não resolve menu ancorado nem aviso com pausa e anúncio para leitor de tela. Biblioteca pronta de componentes com estilo (MUI, shadcn): brigaria com o estilo de visual.md. | https://www.pkgpulse.com/guides/shadcn-ui-vs-base-ui-vs-radix-components-2026 ; https://blog.openreplay.com/shadcn-ui-radix-base-ui-switch/ ; https://api.npmjs.org/downloads/point/last-week/@radix-ui/react-dialog |
| Arrastar a folha para baixo | Feito no próprio componente da folha, com eventos de toque do navegador | Vaul e semelhantes: uma biblioteca a mais para um gesto só. | sem pesquisa |
| Ícones | Tabler Icons (`@tabler/icons-react` 3.59), traço 1,75, pontas arredondadas | Lucide: mais usado, mas não tem versões preenchidas, que visual.md exige para o item ativo e o marcador da coleção. Phosphor: tem preenchidos, mas o traço não é ajustável por ícone no estilo pedido. | https://tabler.io/icons ; https://lucide.dev/ ; https://www.npmjs.com/package/@tabler/icons-react |
| Fonte Inter sem internet | `@fontsource-variable/inter` 5.3 (um arquivo variável cobre os pesos 400 a 700) | Google Fonts pelo site: depende de internet e de um serviço externo. `@fontsource/inter` com pesos separados: mais arquivos e menos usado que a versão variável. | https://fontsource.org/fonts/inter |
| Estilos | Arquivos CSS do próprio Vite (CSS Modules) com variáveis de CSS | Tailwind e afins: mais uma ferramenta para algo que variáveis de CSS já resolvem. | sem pesquisa |
| Carregar o player perto da tela | `IntersectionObserver` do navegador | Bibliotecas de "lazy load": a base já resolve. | sem pesquisa |
| Vídeo do Instagram | Quadro de incorporação oficial (`/p/{código}/embed/`) montado direto pelo app | Script embed.js; oEmbed da Meta (agora sem chave). Motivos na seção "Vídeo do Instagram". | https://www.instagram.com/embed.js ; https://developers.facebook.com/docs/instagram-platform/oembed ; https://developers.facebook.com/blog/post/2026/06/15/tokenless-access-to-meta-oembed-apis/ |
| Formato do link copiado | Aceitar /p/, /reel/, /reels/, /tv/, ignorar parâmetros como `igsh` | Seguir links /share/ pelo backend: exigiria o backend consultar o Instagram. | https://sleekly.pages.dev/blog/what-is-igsh-instagram-links |
| "Colar" | `navigator.clipboard.readText()` do navegador | Nenhuma biblioteca necessária. | sem pesquisa |
| Datas "12 dez." | `Intl.DateTimeFormat` do navegador, em pt-BR | date-fns, dayjs: a base resolve. | sem pesquisa |
| Cópia de segurança | Função `backup` do módulo `sqlite3` do próprio Python | Copiar o arquivo com o app ligado: pode pegar o arquivo no meio de uma escrita. | sem pesquisa |
| Ferramentas no computador | uv (instalador oficial, pasta do usuário) e Node LTS (arquivo .zip oficial, pasta do usuário) | Instalador .msi do Node: pede senha de administrador. nvm, fnm, Volta: mais um programa para instalar. | https://docs.astral.sh/uv/getting-started/installation/ ; https://nodejs.org/en/download |

Apps do mesmo tipo (bibliotecas de referências, "swipe files" de anúncios) organizam os itens como cartões com mídia, nome e etiquetas, com coleções pessoais. A spec já cobre isso; as etiquetas e categorias continuam adiadas, como a pessoa decidiu. Nenhuma função foi acrescentada.

## Decisões

### 1. Separação

* `frontend/` e `backend/` são dois projetos separados na raiz.
* O backend é uma API: todo endereço começa com `/api/` e responde em JSON.
* O frontend nunca abre o arquivo do banco: tudo que ele mostra vem da API, e toda ação é uma chamada à API.
* Por quê: dá para trocar a cara do app sem mexer nas regras, e o contrário.

### 2. Stack

| Parte | Escolha | Necessidade que atende | Por quê, em uma frase |
|---|---|---|---|
| Backend | Python 3.13 com FastAPI (`fastapi[standard]`) | API, validação de entrada | É a base da cerca e já traz o servidor e a validação de email. |
| Banco | SQLite em `backend/dados/formateca.db` | Guardar pessoas, formatos e coleções | Um arquivo só, sem serviço rodando, e aguenta os relacionamentos. |
| Acesso ao banco | SQLModel | Ler e gravar com segurança | Recomendado pela documentação do FastAPI e impede montar consultas com texto solto. |
| Evolução do banco | Alembic | Mudanças numeradas a cada onda | Atualiza o banco sem perder dados. |
| Senha | pwdlib com Argon2 | Senha nunca em texto | É o que a documentação do FastAPI recomenda hoje. |
| Sessão | PyJWT | Saber quem está chamando | Comprovante assinado, recomendado pela documentação. |
| Configuração | pydantic-settings | Ler segredos de arquivo separado | Valida os segredos ao iniciar. |
| Testes | pytest | Conferir as regras do backend | Padrão do FastAPI. |
| Frontend | React 19, Vite 8, TypeScript | Telas no celular e no computador | Base da cerca. |
| Rotas | React Router 8 | Endereço por tela, voltar do navegador | A base não resolve sozinha. |
| Componentes sem estilo | Radix Primitives (`radix-ui`) | Janelas, folha, menu, aviso flutuante acessíveis | Cuida de foco, Esc e leitor de tela sem impor visual. |
| Ícones | Tabler Icons | Contorno e preenchido no mesmo estilo | Única com os dois estilos e traço ajustável. |
| Fonte | Fontsource Inter (variável) | Fonte sem internet | Vem pelo npm. |

### 3. Autenticação e autorização

Base: a forma atual da documentação do FastAPI (Argon2 via pwdlib, token JWT com PyJWT, pessoa atual obtida por dependência com `Depends`), com uma adaptação para navegador: o token vai num cookie protegido em vez do cabeçalho `Authorization`.

* **Como entra:** email e senha em `POST /api/sessao`. O backend busca a pessoa pelo email (em minúsculas) e confere a senha com Argon2. Se o email não existe, confere contra um hash falso, para o tempo de resposta não revelar quais emails existem. Erro sempre genérico ("Email ou senha não conferem").
* **Primeira pessoa:** `POST /api/inicio/primeira-pessoa` só funciona enquanto a tabela de pessoas está vazia; a conferência e a gravação acontecem na mesma transação, com trava de escrita do SQLite (`BEGIN IMMEDIATE`), para duas tentativas ao mesmo tempo não criarem duas "primeiras".
* **Comprovante:** um JWT assinado com HS256 e a chave `FORMATECA_CHAVE_SESSAO`, com o identificador da pessoa (`sub`), data de emissão e validade de 30 dias. Vai num cookie `formateca_sessao` com `HttpOnly` (o JavaScript da página não lê), `SameSite=Strict`, `Path=/api` e `Secure` ligado por configuração quando houver HTTPS.
* **Renovação:** `GET /api/sessao` (chamado ao abrir o app) emite um cookie novo quando o atual tem mais de 1 dia. Assim a sessão fica aberta enquanto a pessoa usa, e vence depois de 30 dias parada.
* **Sair:** `DELETE /api/sessao` apaga o cookie.
* **Como o backend identifica quem chama:** a dependência `pessoa_atual` lê o cookie (pelo esquema de segurança `APIKeyCookie` do FastAPI), confere assinatura e validade, e carrega a pessoa do banco. Cookie ausente, inválido, vencido, ou pessoa inexistente: resposta 401, e o frontend leva para Entrar com "Sua sessão terminou. Entre de novo." (só quando havia sessão antes).
* **Papéis:** um papel só. Toda rota, exceto `GET /api/inicio`, `POST /api/inicio/primeira-pessoa` e `POST /api/sessao`, declara a dependência `pessoa_atual`; não existe rota autenticada sem ela. Um teste automático percorre todas as rotas e confirma que respondem 401 sem sessão.
* **Isolamento:** formatos e pessoas são da equipe inteira (sem filtro). A coleção é isolada: toda consulta e toda alteração de Item da coleção usa `pessoa_atual.id` como filtro obrigatório, vindo do comprovante, nunca de um campo enviado pelo navegador. Os endereços da coleção recebem só o identificador do formato. A camada de dados da coleção não tem nenhuma função que leia itens sem receber a pessoa.
* **Proteção contra pedidos forjados por outros sites:** cookie `SameSite=Strict`, frontend e API no mesmo endereço (o Vite repassa `/api` ao backend), API sem CORS liberado e aceitando corpo só em JSON.
* **Nunca devolve hash de senha:** as respostas usam esquemas próprios de saída, sem o campo da senha.
* **Assumido:** sem limite de tentativas de entrar na primeira versão (só abre no próprio computador); entra antes de publicar, junto com HTTPS e cookie `Secure`.

### 4. Proteção de dados

* **Senhas:** só o hash Argon2. Nunca aparecem em resposta, registro de erro ou arquivo.
* **Emails:** visíveis só para a equipe autenticada (`GET /api/pessoas` exige sessão).
* **Coleção:** privada, pelo isolamento acima.
* **Validação no backend:** todo corpo de pedido passa por esquema Pydantic com tamanhos máximos (seção "Lacunas"), facilidade só entre `facil`, `media`, `dificil`, email válido, link conferido pela regra do Instagram. Texto é guardado como veio e mostrado pelo React, que escapa o conteúdo (sem HTML vindo do usuário).
* **Cabeçalhos:** as respostas da API levam `X-Content-Type-Options: nosniff` e `Cache-Control: no-store`.
* **Arquivos:** nenhum. O vídeo não é guardado; vem do Instagram.
* **Exclusão:** física. Apagar formato remove o formato e todos os Itens da coleção ligados a ele, na mesma transação (e a chave estrangeira com `ON DELETE CASCADE` garante o mesmo, com `PRAGMA foreign_keys=ON` em toda conexão). Tirar da coleção remove o item. Pessoas não são removidas na primeira versão.
* **Banco:** `backend/dados/formateca.db` (mais os arquivos auxiliares `formateca.db-wal` e `formateca.db-shm` enquanto o app roda, pelo modo WAL do SQLite).
* **Cópia de segurança:** toda vez que o backend inicia, antes de aplicar mudanças no banco, ele faz uma cópia completa e consistente com a função `backup` do SQLite em `backend/dados/copias/formateca-AAAA-MM-DD_HHMMSS.db`. Ficam as 30 cópias mais recentes; as mais antigas são removidas sozinhas (assumido). A pasta `backend/dados/` fica fora do controle de versão (`.gitignore`). Para ter uma cópia fora do computador, basta copiar `backend/dados/copias/` para um pendrive ou pasta na nuvem; o Claude faz isso a pedido.

### 5. Evolução do banco

* Ferramenta: Alembic, com a pasta `backend/migracoes/`.
* Cada mudança é um arquivo numerado em `backend/migracoes/versoes/`: `0001_inicial.py`, `0002_....py`, e assim por diante; o número é também o identificador da revisão, e cada uma aponta para a anterior.
* Ao iniciar, o backend (no `lifespan` do FastAPI) faz a cópia de segurança e depois roda `alembic upgrade head` pelo próprio Python; só então começa a responder. O Alembic guarda na tabela `alembic_version` qual foi a última mudança aplicada, e aplica só as que faltam.
* SQLite tem pouca capacidade de alterar tabelas; o Alembic é configurado com `render_as_batch=True`, que recria a tabela copiando os dados, sem perder nada.
* Regras para quem escreve uma mudança: campo novo obrigatório entra com valor padrão para as linhas antigas; nunca apagar tabela ou coluna com dados sem antes migrar os dados; cada mudança tem também o caminho de volta (`downgrade`); conferir a mudança gerada automaticamente antes de usar.
* `SQLModel.metadata.create_all` não é usado: só o Alembic cria e muda tabelas.
* Apagar ou recriar o arquivo do banco nunca é forma de atualizar.

Tabelas da primeira mudança (`0001_inicial`):

| Tabela | Campos |
|---|---|
| `pessoa` | `id` (número), `nome` (até 80), `email` (até 254, único, minúsculo), `senha_hash`, `cadastrada_em` (UTC) |
| `formato` | `id`, `codigo_instagram` (único: o código do post, que identifica o conteúdo), `tipo_link` (`p` ou `reel`), `link` (endereço normalizado), `nome` (até 150), `facilidade` (`facil`, `media`, `dificil`), `mandado_por_id` (pessoa), `mandado_em` (UTC), `editado_em` (UTC, opcional) |
| `item_colecao` | `pessoa_id`, `formato_id` (apaga junto com o formato), `guardado_em` (UTC); chave única pelo par pessoa e formato |
| `instalacao` | uma linha só: `importacao_inicial_em` (UTC, opcional), marca de que a planilha já entrou |

Índices: `formato(mandado_em)`, `item_colecao(pessoa_id, guardado_em)`.

### 6. Organização interna

**Backend** (agrupado por assunto do produto; em cada assunto, rotas, regras e dados separados):

```
backend/
  pyproject.toml, uv.lock, .python-version, alembic.ini
  .env (segredos, fora do controle de versão), .env.example
  dados/                      banco e cópias (fora do controle de versão)
  migracoes/                  env.py e versoes/0001_inicial.py ...
  app/
    main.py                   cria o app, lifespan (cópia + migrações), junta as rotas
    configuracao.py           lê .env
    banco.py                  conexão, PRAGMAs, sessão por pedido
    seguranca.py              hash de senha, token, dependência pessoa_atual
    erros.py                  formato único de erro
    copia_seguranca.py
    acesso/                   primeiro acesso, entrar, sair, quem sou eu
    pessoas/                  equipe
    formatos/                 inclui link_instagram.py (validar e normalizar link)
    colecao/
    importacao/               formatos_iniciais.csv (os 73 de spec/importacao.md) e a regra de importar
    ferramentas/              comando de manutenção para redefinir senha
  testes/
```

Cada assunto tem `rotas.py` (só recebe e responde), `regras.py` (regras de negócio), `dados.py` (consultas ao banco), `modelos.py` (tabelas) e `esquemas.py` (o que entra e sai na API). As rotas chamam as regras; só as regras chamam os dados.

**Frontend:**

```
frontend/
  index.html                  script curto que aplica o tema antes da primeira pintura
  vite.config.ts              repassa /api ao backend
  src/
    main.tsx, rotas.tsx
    tema/                     variaveis.css (cores das duas paletas, fontes, medidas), base.css
    api/                      cliente.ts (fetch com cookie, erros) e um arquivo por assunto
    componentes/              peças reutilizáveis (lista em "Visual")
    telas/                    Entrar, Biblioteca, MandarFormato, MinhaColecao, Equipe
    estado/                   sessão, avisos, coordenador de vídeo
```

Por quê: cada parte tem um só motivo para mudar (a regra muda em `regras.py`, o texto muda na tela, o Instagram muda só em `link_instagram.py` e no componente do player), então dá para mexer numa sem quebrar as outras.

### 7. Contrato da API

Formato de erro único: `{"codigo": "...", "mensagem": "...", "detalhes": {...}}`. O frontend mostra os textos de spec/visual.md a partir do `codigo`. Erros de validação de campo usam o código `campo_invalido` com o nome do campo em `detalhes`.

Formato devolvido nas listas e operações de formato:
`{id, nome, facilidade, link, incorporacao, mandado_por: {id, nome}, mandado_em, editado_em, na_minha_colecao}`, em que `link` é o endereço normalizado (usado em "Abrir no Instagram") e `incorporacao` é o endereço do player (`https://www.instagram.com/{p|reel}/{código}/embed/`).

| # | Operação | Quem chama (tela) | Recebe | Devolve | Regras verificadas |
|---|---|---|---|---|---|
| 1 | `GET /api/inicio` | Entrar, sem sessão | nada | `{precisa_primeiro_acesso}` | Nenhuma; diz só se existe alguém. |
| 2 | `POST /api/inicio/primeira-pessoa` | Entrar (primeiro acesso) | `{nome, email, senha}` | 201, pessoa `{id, nome, email}` e cookie de sessão | Só se não existe ninguém (409 `ja_existe_pessoa`); email válido; senha de 8 a 128; na mesma transação, importa os formatos da planilha se `instalacao.importacao_inicial_em` estiver vazio. |
| 3 | `POST /api/sessao` | Entrar | `{email, senha}` | pessoa e cookie | 401 `credenciais_invalidas`, genérico. |
| 4 | `GET /api/sessao` | Ao abrir o app (todas as telas) | nada | pessoa atual | Sessão válida (401); renova o cookie se tiver mais de 1 dia. |
| 5 | `DELETE /api/sessao` | Sair (menu da conta, barra lateral) | nada | 204, cookie apagado | Nenhuma. |
| 6 | `GET /api/pessoas` | Equipe | nada | lista `{id, nome, email}` em ordem alfabética | Sessão válida. |
| 7 | `POST /api/convites` | Equipe (Convidar pessoa > Gerar link) | nada | 201, `{codigo, criado_em}` (o código aparece só aqui; a tela monta o link `/convite/{codigo}`) | Sessão; grava quem convidou. Substitui o antigo `POST /api/pessoas` (cadastro com senha inicial), que saiu. |
| 7a | `GET /api/convites/{codigo}` | Criar conta pelo convite, sem sessão | código | `{convidado_por}` (nome de quem convidou) | Pública; 404 `convite_invalido` se não existe ou já foi usado. |
| 7b | `POST /api/convites/{codigo}/conta` | Criar conta pelo convite, sem sessão | `{nome, email, senha}` | 201, pessoa e cookie de sessão | Pública; 404 `convite_invalido` se não existe ou já foi usado; email válido e ainda sem acesso (409 `email_ja_cadastrado`); senha de 8 a 128; nome de 1 a 80; cria a conta e marca o convite como usado na mesma transação. |
| 8 | `GET /api/formatos` | Biblioteca | nada | `{total, formatos: [...]}` do mais novo para o mais antigo, com `na_minha_colecao` de quem pede | Sessão. |
| 9 | `GET /api/formatos/{id}` | Mandar formato (editar) | id | formato | Sessão; 404 `formato_nao_encontrado`. |
| 10 | `POST /api/formatos/conferir-link` | Mandar formato (ao sair do campo de link) | `{link, formato_em_edicao_id?}` | `{link_normalizado, repetido: {id, nome} ou null}` | Sessão; 422 `link_invalido`; repetido compara pelo código do post, ignorando o próprio formato em edição. |
| 11 | `POST /api/formatos` | Mandar formato | `{link, nome, facilidade}` | 201, formato | Sessão; campos obrigatórios; `link_invalido`; 409 `link_repetido` com `{formato_id, nome}`; grava quem mandou e quando. |
| 12 | `PUT /api/formatos/{id}` | Mandar formato (Salvar alterações) | `{link, nome, facilidade}` | formato | Sessão; 404 `formato_nao_encontrado`; mesmas regras do 11 (repetido ignora o próprio); grava `editado_em`; não muda quem mandou. |
| 13 | `DELETE /api/formatos/{id}` | Biblioteca e Minha coleção (Apagar formato, depois da confirmação) | id | 204 | Sessão; apaga junto os itens de coleção de todo mundo; se já não existe, também 204. |
| 14 | `GET /api/colecao` | Minha coleção | nada | `{total, formatos: [... + guardado_em]}` do guardado por último para o primeiro | Sessão; só itens da pessoa autenticada. |
| 15 | `PUT /api/colecao/{formato_id}` | Cartão (Guardar) e aviso (Desfazer) | id do formato | 204 | Sessão; 404 se o formato não existe; repetir não duplica; grava na coleção da pessoa autenticada. |
| 16 | `DELETE /api/colecao/{formato_id}` | Cartão (Na coleção, para tirar) | id do formato | 204 | Sessão; só mexe na coleção da pessoa autenticada; se não estava, também 204. |

Regra do link (em `formatos/link_instagram.py`, usada pelas operações 10, 11, 12 e pela importação): aceita endereços de `instagram.com`, `www.instagram.com`, `m.instagram.com` e `instagr.am`, com ou sem `https://`, no formato `[/perfil]/{p|reel|reels|tv}/{código}`, em que o código tem letras, números, `_` e `-`. Ignora tudo depois de `?` ou `#`. Normaliza para `https://www.instagram.com/{p|reel}/{código}/` (`reels` vira `reel`; `tv` vira `p`). O código é o que identifica o conteúdo e é único na biblioteca.

Importação (dentro da operação 2): lê `backend/app/importacao/formatos_iniciais.csv` (nome, facilidade, link; os 73 de spec/importacao.md, com a facilidade já convertida), passa cada link pela regra acima, pula linhas inválidas ou repetidas, grava com a primeira pessoa como quem mandou e `mandado_em` = agora menos N segundos (N = posição na planilha menos 1), para a linha 1 ficar no topo. Marca `instalacao.importacao_inicial_em`. Nunca roda de novo.

### 8. Processamento em segundo plano

Nenhum. A spec não tem avisos nem tarefas agendadas. A cópia de segurança roda ao iniciar o backend, antes de ele responder.

### 9. Segredos

* Arquivo `backend/.env`, fora do código e do controle de versão, com:
  * `FORMATECA_CHAVE_SESSAO`: chave aleatória de 64 caracteres para assinar o comprovante de sessão. O Claude gera ao preparar o computador (com `secrets.token_hex(32)` do Python) e grava direto no arquivo; ninguém precisa ver.
  * `FORMATECA_CAMINHO_BANCO=dados/formateca.db`
  * `FORMATECA_DIAS_SESSAO=30`
  * `FORMATECA_COOKIE_SEGURO=false` (vira `true` quando houver HTTPS)
* `backend/.env.example` com os mesmos nomes e valores de exemplo, sem a chave real.
* Se a chave faltar ou for curta, o backend não inicia e diz o que falta.
* O app não usa IA nem serviço pago: não há chave da Anthropic nem de outro serviço. O frontend não tem segredos.

### 10. Execução local

A pessoa não instala nem inicia nada. O Claude faz assim:

**Ajustes feitos na onda 1.1 (18/12/2026), com o que este computador exige:**

* O Windows tem o Controle Inteligente de Aplicativos ligado, que bloqueia programas sem assinatura digital. O Python baixado pelo uv (`uv python install`) não tem assinatura e é bloqueado. Por isso o Python é o oficial da Python Software Foundation (assinado), tirado do pacote NuGet oficial `python` (sem instalador e sem registro do Windows) e copiado para `%USERPROFILE%\.local\python313`. O `pyproject.toml` tem `python-downloads = "never"` para o uv não tentar baixar outro.
* Pastas criadas direto em `%APPDATA%` ou `%LOCALAPPDATA%` pelo Claude ficam visíveis só para o app do Claude; por isso nada da Formateca fica lá. O Node ficou em `%USERPROFILE%\.local\nodejs`.
* A porta 5173 já é usada por outro programa do computador (WSL). O frontend usa a **5190**.

1. **Confere as ferramentas**, pelo caminho completo:
   * uv em `%USERPROFILE%\.local\bin\uv.exe`.
   * Python em `%USERPROFILE%\.local\python313\python.exe` (3.13, oficial e assinado).
   * Node em `%USERPROFILE%\.local\nodejs\node.exe` (LTS; precisa ser 20.19 ou mais novo, exigido pelo Vite 8).
2. **Instala o que faltar, na pasta do usuário, sem senha de administrador:**
   * uv: instalador oficial `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`, que instala em `%USERPROFILE%\.local\bin`.
   * Python: baixar `https://api.nuget.org/v3-flatcontainer/python/{versão 3.13.x}/python.{versão}.nupkg`, descompactar e copiar a pasta `tools` para `%USERPROFILE%\.local\python313`; conferir que `python.exe` tem assinatura válida.
   * Node: o arquivo `.zip` oficial da versão LTS atual para Windows x64, de https://nodejs.org/dist/, conferido pela lista `SHASUMS256.txt` do mesmo endereço e descompactado em `%USERPROFILE%\.local\nodejs`. O instalador `.msi` não é usado porque pede administrador.
   * Sempre o caminho completo, para não depender de reabrir o Claude Code depois de instalar. O npm roda como `node %USERPROFILE%\.local\nodejs\node_modules\npm\bin\npm-cli.js`, com `%USERPROFILE%\.local\nodejs` no começo do PATH da sessão.
3. **Prepara o projeto:** em `backend/`, `uv venv --python %USERPROFILE%\.local\python313\python.exe .venv` (só na primeira vez) e `uv sync`; cria `backend/.env` com a chave gerada; `npm install` em `frontend/` (pelo npm-cli.js acima).
4. **Inicia, em segundo plano:**
   * Backend: em `backend/`, `.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000` (ao iniciar, faz a cópia de segurança e atualiza o banco).
   * Frontend: em `frontend/`, `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5190 --strictPort`. O Vite repassa tudo que começa com `/api` para `http://127.0.0.1:8000`.
   * Testes do backend: em `backend/`, `uv run --no-sync python -m pytest -q`.
   * MCP (spec/mcp.md): endereço `http://127.0.0.1:8000/mcp`, cabeçalho `Authorization: Bearer <token>`. Cada pessoa cria o próprio token (um só) na tela "Conectar IA" (`/conectar-ia`), que mostra o texto pronto para colar na IA; o endereço nesse texto vem de `FORMATECA_MCP_URL` (ao hospedar, trocar pelo público). Na conferência com a cópia de teste, rodar o backend de teste com `FORMATECA_MCP_URL=http://127.0.0.1:8001/mcp`. Pelo comando, a pedido: em `backend/`, `.venv\Scripts\python.exe -m app.ferramentas.token_mcp criar email@exemplo.com` (mostra uma vez) ou `... revogar email@exemplo.com`. Ao hospedar, acrescentar o nome público em `FORMATECA_MCP_HOSTS` no `backend/.env`.
   * Senha esquecida (a pedido da pessoa): em `backend/`, `"senha-nova" | & .venv\Scripts\python.exe -m app.ferramentas.redefinir_senha email@exemplo.com`. A senha vai pela entrada, não pelo comando; o PowerShell daqui manda uma marca invisível (BOM) no começo, que o comando ignora. Funciona com o backend ligado.
   * Conferência com banco separado (para não gastar o primeiro acesso da pessoa): outro backend com `FORMATECA_CAMINHO_BANCO` apontando para um arquivo temporário e **`FORMATECA_CHAVE_SESSAO` com uma chave própria de teste** (cookies não separam por porta: com a mesma chave, um comprovante de teste valeria no app de verdade), na porta 8001, e outro frontend com `FORMATECA_API=http://127.0.0.1:8001`, na porta 5191, com `--bypass-lock` (o Vite 8 recusa dois servidores no mesmo projeto sem isso).
   * **Antes de pedir o teste à pessoa** (lição de 18/12/2026, fase 3): com dois servidores do Vite no mesmo projeto, o de 5190 pode ficar com uma versão antiga de um arquivo e mostrar a tela "Unexpected Application Error". Depois de toda conferência, desligar a cópia de teste, religar o Vite de 5190 e abrir http://localhost:5190 no navegador, conferindo que carrega sem erro (e que os arquivos mudados são servidos na versão atual).
   * Os dois ouvem só no próprio computador.
5. **Abre o app** em **http://localhost:5190** (o Claude pode abrir o navegador com esse endereço).
6. **Modo celular:** no Chrome ou Edge, F12 e depois Ctrl+Shift+M; escolher um aparelho (por exemplo iPhone 12 Pro ou Pixel 7) no topo da tela.
7. **Testar os tipos de usuário:** há um tipo só. A pessoa cria o primeiro acesso, cadastra uma segunda pessoa em Equipe e entra com ela numa janela anônima, para conferir que cada coleção é só de quem guardou.
8. **Internet:** precisa só para os vídeos do Instagram; o resto do app funciona sem.

### 10b. Hospedagem (pedido da pessoa em 18/12/2026)

"Derruba a minha coleção de fluxos n8n no meu KVM 1 samuel.sublate e coloca a nossa lá, no Caddy." Endereço escolhido pela pessoa: **https://formateca.samuelsublate.com.br**, levando os dados do computador (banco atual).

* **Servidor:** VPS KVM 1 "samuel.sublate" da Hostinger (Ubuntu 24.04, IP 72.60.57.36). Acesso do Claude por uma chave SSH própria (`%USERPROFILE%\.ssh\formateca_vps`), cadastrada pela API da Hostinger com a permissão da pessoa.
* **DNS:** o domínio samuelsublate.com.br tem o DNS na Hostinger; o subdomínio `formateca` ganha registros A (72.60.57.36) e AAAA (2a02:4780:66:f3f5::1).
* **Sem Docker** (regra da cerca): o backend roda como serviço do sistema (`systemd`, unidade `formateca`), com o usuário de sistema `formateca`, em `127.0.0.1:8100`, a partir de `/opt/formateca/backend` (Python 3.13 e dependências pelo uv, com `UV_PYTHON_DOWNLOADS=automatic` só no servidor). O banco fica em `/opt/formateca/dados/formateca.db` e as cópias de segurança em `/opt/formateca/dados/copias`.
* **Frontend:** construído no computador (`vite build`) e enviado para `/opt/formateca/site`, servido como arquivos estáticos.
* **Caddy** no lugar do nginx (que só servia a coleção n8n; a configuração dele fica guardada, desligada): HTTPS automático, `/api/*` e `/mcp` para o backend, o resto para os arquivos do site, com volta para `index.html` nos endereços do app.
* **`backend/.env` no servidor** (fora do código): chave de sessão nova gerada no próprio servidor, `FORMATECA_CAMINHO_BANCO=/opt/formateca/dados/formateca.db`, `FORMATECA_COOKIE_SEGURO=true`, `FORMATECA_MCP_HOSTS=formateca.samuelsublate.com.br,127.0.0.1:*`, `FORMATECA_MCP_URL=https://formateca.samuelsublate.com.br/mcp`.
* **Coleção n8n:** parada (`docker compose stop`), sem apagar arquivos, containers ou dados; dá para religar. O "dashboard" na porta 8080 não é tocado.
* **Atualizar depois:** reconstruir o frontend, enviar `site/` e `backend/` (sem `.venv`, `dados` e `.env`), `uv sync` e `systemctl restart formateca`.

### 11. Visual

* **Variáveis num lugar só:** `frontend/src/tema/variaveis.css` tem todas as cores das duas paletas (em `[data-tema="escuro"]` e `[data-tema="claro"]`), fonte, tamanhos de texto, espaçamentos, cantos, sombras, alturas, larguras (barra lateral 248 px, coluna mínima 340 px, cartão até 540 px) e durações de movimento, exatamente como spec/visual.md. Os pontos de troca (720 e 1024 px) ficam anotados no mesmo arquivo e usados só nos CSS da casca e da lista. Nenhum componente escreve cor ou medida solta.
* **Tema:** um script curto em `index.html` lê a escolha guardada no aparelho e põe `data-tema` na raiz antes da primeira pintura (sem piscar), e acerta a `theme-color`. A troca grava no aparelho; não passa pela API.
* **Fonte:** `@fontsource-variable/inter`, importada em `main.tsx`; números tabulares com `font-variant-numeric: tabular-nums` nas contagens. Não usa o site do Google Fonts.
* **Ícones:** Tabler Icons, 24 px, traço 1,75; versões "Filled" para o item ativo da barra e o marcador da coleção.
* **Componentes feitos uma vez** (em `src/componentes/`): Botão (principal, secundário, perigo, texto, ícone, ocupado); Botão da coleção (troca na hora e volta atrás se a API falhar); Campo (rótulo, ajuda, erro, botão interno "Colar"/"Mostrar"); Escolha de facilidade (botões de rádio nativos do navegador, que já andam com as setas); Selo de facilidade; Cartão de formato; Player do Instagram; Lista de cartões (grade `auto-fill` com mínimo de 340 px, esqueletos, vazio, erro); Aviso flutuante; Aviso no lugar; Janela de confirmação; Folha inferior; Menu "Mais opções"; Menu da conta; Casca (barra inferior ou lateral e topo); Esqueleto; Estado vazio; Linha de pessoa.
* **Biblioteca de componentes:** Radix Primitives, sem estilo, só para o comportamento de Dialog (janela de confirmação, folha inferior, janela de cadastrar pessoa), DropdownMenu ("Mais opções") e Toast (aviso flutuante com pausa e anúncio para leitor de tela). O visual é todo de spec/visual.md, em CSS próprio. Nenhuma biblioteca com estilo pronto.
* **Interações especiais de spec/visual.md:**
  * Players do Instagram na lista: seção seguinte.
  * "Colar": `navigator.clipboard.readText()` ao toque; o botão some se o navegador não oferecer.
  * Posição de rolagem: o app guarda a posição de cada lista ao sair para Mandar formato e a restaura depois que a lista carrega, usando as alturas de player já medidas para o lugar não mudar. Rolar até um cartão e destacar: o cartão é localizado pelo identificador (endereço `?destaque={id}`).
  * Saída animada do cartão e foco no seguinte: CSS com respeito a `prefers-reduced-motion`.

### Vídeo do Instagram (ponto de atenção)

**O que a pesquisa encontrou**

* Existem três formas oficiais, todas sem conta nem chave:
  1. **oEmbed da Meta** (`graph.facebook.com/.../instagram_oembed?url=`): desde junho de 2026 pode ser chamado sem token. Devolve um HTML que é só um bloco de citação mais o script embed.js, e uma largura; a Meta não publica os limites de uso sem token.
  2. **Script embed.js** (`https://www.instagram.com/embed.js`): procura blocos de citação na página e troca cada um por um quadro (iframe). Lendo o próprio script: ele monta o endereço `{link do post}/embed/` (ou `/embed/captioned/` para mostrar a legenda) com `?cr=1&wp={largura}&rd={origem do site}`, carrega no máximo 3 quadros ao mesmo tempo, desiste em 10 segundos, e recebe do quadro mensagens `MOUNTED` (montou), `LOADING` e `MEASURE` (com a altura), só de endereços do instagram.com.
  3. **Quadro direto** em `https://www.instagram.com/{p|reel}/{código}/embed/`: é o mesmo que o script monta. A página de incorporação responde normalmente quando pedida como quadro (sem bloqueio de exibição em outro site); funciona com /p/ e com /reel/.
* **O que dá para controlar:** largura (o player se ajusta ao espaço, com mínimo de cerca de 326 px); altura (vem pela mensagem `MEASURE`); com ou sem legenda (`/embed/` ou `/embed/captioned/`); quando o player carrega e descarrega (o app decide quando montar o quadro); saber que montou (`MOUNTED`).
* **O que não dá:** dar play, pausa, mudo ou começar sozinho por fora (não há comando para o quadro); tema escuro (o player é sempre claro, com fundo branco e borda); esconder a moldura ou os botões do Instagram; saber com certeza que um post foi apagado ou ficou privado (o Instagram pode mostrar o próprio aviso dentro do quadro).

**Decisão (dentro da cerca: nada instalado, nenhuma conta, nenhuma chave)**

O componente `PlayerInstagram` monta o quadro direto, sem embed.js e sem oEmbed:

* **Endereço:** `incorporacao` vinda da API (`https://www.instagram.com/{p|reel}/{código}/embed/`, sem legenda) mais `?cr=1&wp={largura do cartão}&rd={origem do app}`, os mesmos parâmetros do script oficial. Não envia o caminho da tela.
* **Atributos do quadro:** `title="Vídeo do formato {nome}"`, sem borda, sem barra de rolagem, `allowfullscreen`, largura 100% do cartão. Assumido: `sandbox` com `allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation`, que impede o quadro de trocar a página do app; se na construção o player não tocar com isso, o `sandbox` sai e fica registrado.
* **Carregar perto da tela:** um `IntersectionObserver` com margem de uma tela monta o quadro quando o cartão se aproxima; no máximo 3 quadros carregando ao mesmo tempo (fila), como o script oficial faz.
* **Descarregar longe:** outro observador desmonta o quadro quando o cartão fica a mais de duas telas, guardando a altura medida numa memória do app (por formato), para a lista não pular. Ao voltar, o player é montado de novo.
* **Altura e estados:** um único ouvinte de mensagens da janela aceita só mensagens de `https://*.instagram.com`, identifica o quadro pela origem da mensagem (`event.source`), e usa `MOUNTED` como "pronto" e `MEASURE` como altura. Enquanto não monta, o bloco 4:5 com "Carregando vídeo…". Sem `MOUNTED` em 10 segundos: erro do vídeo com "Tentar de novo" (remonta) e "Abrir no Instagram" (abre `link` em outra aba).
* **Um vídeo por vez:** como não há comando de pausa, o app para o vídeo recarregando o quadro (o vídeo volta ao começo, como spec/visual.md já prevê). Para saber em qual player a pessoa tocou: quando a página perde o foco, o app confere qual quadro ficou com o foco (`document.activeElement`), e continua conferindo a cada meio segundo enquanto o foco estiver fora da página (para pegar a troca direta de um player para outro). Quando o foco passa a outro player, o anterior é recarregado. Reforço: um player que estava ativo e sai inteiro da área visível também é recarregado, o que para o som de qualquer vídeo fora da tela.
* **Tema:** o player fica claro nos dois temas; o cartão em volta dá a moldura do app (já aceito em spec/visual.md).
* **Na construção:** conferir no navegador que as mensagens `MOUNTED` e `MEASURE` chegam. Se o Instagram mudar esse comportamento, plano B dentro da cerca: usar o embed.js oficial dentro de cada cartão, mantendo o carregar perto e descarregar longe (perdendo só o aviso de "pronto", que passa a ser pelo tempo limite).

**Descartados**

* embed.js como forma principal: procura e troca blocos na página inteira por conta própria, o que briga com o React (que controla a página), não avisa falhas e não deixa descarregar um player específico.
* oEmbed sem token: devolve o mesmo embed.js, não acrescenta controle, depende de limites de uso não publicados e faria o app chamar a Meta a cada cadastro.
* Capa com botão de play do app: recusada pela mesa de design em spec/visual.md (dois toques), e a capa do post não vem sem serviço externo.
* Baixar o vídeo: fora de escopo e contra a spec.

## Conferência da cerca

| Regra | Situação |
|---|---|
| Backend em Python com FastAPI | Cumprida. |
| Frontend em React com Vite, mesmo código para celular e computador | Cumprida. |
| SQLite se há relacionamentos | Cumprida: há 1:N e N:N; banco em `backend/dados/formateca.db`. |
| A pessoa não instala nada; só uv e Node, na pasta do usuário, sem administrador | Cumprida: uv pelo instalador oficial em `%USERPROFILE%\.local\bin`; Node pelo .zip oficial em `%LOCALAPPDATA%\Programs\nodejs`; o resto pelo uv e pelo npm. |
| Proibido Docker, banco como serviço, Redis, filas, biblioteca que exija outro programa | Cumprida: nenhuma; Argon2 vem pronto pelo pip, sem compilar. |
| Nenhuma conta, chave ou plano pago de serviço externo | Cumprida: o player do Instagram é público e sem chave; não há IA. A exceção de IA não é usada. |
| Só bibliotecas gratuitas e de código aberto | Cumprida: bibliotecas com licença MIT, BSD ou Apache; a fonte Inter com licença aberta de fontes (SIL OFL). |
| Poucas ferramentas | Cumprida: rotas, busca de dados, carregamento perto da tela, área de transferência, datas, rádio de facilidade e cópia de segurança usam o que a base já tem. |
| Frontend e backend separados; frontend só fala com a API | Cumprida. |
| Regras e permissões no backend | Cumprida, inclusive a conferência do link ao sair do campo. |
| Segurança mínima | Cumprida: Argon2; segredos em `backend/.env`; coleção filtrada pela pessoa do comprovante; toda entrada validada no backend. |
| Roda só no computador da pessoa, sem ela instalar ou iniciar | Cumprida. |
| Sem serviço externo para entrar ou avisar | Cumprida: email e senha; avisos só dentro do app. |

## Assumido (nesta etapa)

* Corrigidos em visao.md o "uso de uma pessoa só" e o "computador como uso principal", para concordar com usuarios.md.
* Corrigido em visual.md: depois do primeiro acesso, a pessoa cai na Biblioteca já preenchida pela planilha.
* Fonte Inter pelo npm (Fontsource), sem o site do Google Fonts.
* Player montado direto pelo quadro oficial de incorporação, sem embed.js e sem oEmbed; plano B é o embed.js.
* Nova operação "conferir link" ao sair do campo, com a regra no backend.
* Links /share/ do Instagram não são aceitos na primeira versão.
* "Quem mandou" mostra só o primeiro nome.
* Sessão de 30 dias, renovada sozinha enquanto a pessoa usa.
* Comprovante de sessão em cookie protegido, em vez do cabeçalho da documentação.
* Sem limite de tentativas de entrar na primeira versão; entra na publicação.
* Tamanhos máximos: nome do formato 150, nome da pessoa 80, email 254, senha de 8 a 128; email em minúsculas.
* "Desfazer" de tirar da coleção guarda de novo com a data de agora.
* Apagar formato já apagado e tirar da coleção o que não estava respondem como sucesso.
* Biblioteca inteira numa chamada, sem paginação.
* Senha esquecida: o Claude redefine por comando de manutenção, a pedido.
* Cópia de segurança a cada início do backend, guardando as 30 mais recentes em `backend/dados/copias/`.
* `sandbox` no quadro do Instagram, retirado se impedir o player de tocar.
* "Um vídeo por vez" detectado pelo foco no quadro, com reforço de parar o player que sai da tela; em alguns navegadores de celular a troca de foco pode não ser percebida, e aí o vídeo anterior para só quando sai da tela.
* Testes automáticos só no backend na primeira versão; o frontend é conferido no navegador.
* TypeScript no frontend.
