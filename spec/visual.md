# Visual e interface

Documento da etapa 4 (mesa redonda de design). Decide a navegação, a arrumação de cada tela, os componentes, os textos e o estilo da Formateca. Telas, ações e regras são as de spec/telas.md; nada foi criado nem tirado.

Revisão 14 (pedido da pessoa em 18/12/2026): no computador (a partir de 1024 px), as telas Entrar e Criar conta pelo convite ficam maiores: coluna de 520 px (era 400), logo vertical de 128 px de altura, título de 44 px, campos e botão de 56 px de altura, textos dos campos com 18 px, rótulos com 16 px e botão com 17 px. No celular, nada muda. Também a pedido da pessoa: o nome do formato da frente (com a facilidade e quem mandou) fica logo embaixo do painel da frente, na mesma distância (13 px no tamanho do palco) que os nomes dos painéis do lado têm dos seus painéis, e acompanha o painel quando ele sobe ou desce; a contagem, "Guardar" e "Ver no Instagram" continuam embaixo. Arrastar em cima do vídeo da frente gira a roda (uma camada invisível cobre o vídeo, menos o meio, onde fica o play do Instagram; enquanto o vídeo toca, a camada sai para dar para pausar). E a tela Entrar não mostra mais o título "Entrar" em cima do formulário (fica só para leitor de tela; o botão continua "Entrar").

Revisão 13 (pedido da pessoa em 18/12/2026): **a identidade visual da Formateca.** O logo são três lombadas de biblioteca que também são quadros de vídeo, a terceira encostada e verde-limão (`#C4EE52`), com a palavra "Formateca" em Plus Jakarta Sans ExtraBold. Os arquivos ficam em `frontend/public/marca/` (vetores) e na raiz de `frontend/public/` (favicons), copiados do pacote da marca (`formateca-logo`). Onde vai: na barra de cima do computador e no topo enxuto do celular, o **logo horizontal** branco e verde (30 px de altura no computador, 26 px no celular; mínimo do guia: 96 px de largura), como link para a Biblioteca; nas telas Entrar, Criar conta pelo convite e Sem conexão, o **logo vertical** (88 px de altura), centrado. Ele substitui o nome escrito com o ponto verde-limão. Aba do navegador: `favicon.svg` e `favicon.ico`; tela inicial do iPhone: `apple-touch-icon.png`; app instalado (Android e Chrome): `manifest.webmanifest` com `icon-192`, `icon-512` e `icon-maskable-512`, fundo `#0A0A0A`. Regras do guia: respiro mínimo de uma lombada em volta, sem trocar cores, inclinar, esticar ou pôr sombra.

Revisão 12 (pedido da pessoa em 18/12/2026): a facilidade do meio se chama **"Médio"**, não "Média", em todo lugar (filtro de cima, selo, escolha da facilidade, textos da IA). Onde este documento diz "Média", leia "Médio". O valor guardado continua `media`.

Revisão 11 (pedido da pessoa em 18/12/2026): **o campo "Nome do formato" sugere os nomes que já existem.** Em Mandar e Editar formato, ao tocar no campo aparece logo embaixo dele a lista dos nomes já usados na biblioteca (sem repetir; nomes iguais com maiúsculas ou espaços diferentes aparecem uma vez, na grafia mais usada), em ordem alfabética, rolando quando passa de 6. Conforme a pessoa digita, a lista mostra só os nomes que contêm o que foi digitado (sem diferença de maiúsculas e acentos). Tocar num nome preenche o campo e fecha a lista. Se nenhum servir, a pessoa escreve um nome novo. Teclado: setas sobem e descem, Enter escolhe, Esc fecha a lista. Para leitor de tela, o campo é uma caixa de combinação com a lista de sugestões. Sem nenhum nome que combine, a lista some. A ajuda embaixo do campo vira "Escolha um nome que já existe ou escreva um novo."

Revisão 10 (pedido da pessoa em 18/12/2026): **convite por link no lugar do cadastro com senha.** Na Equipe, o botão "Cadastrar pessoa" vira **"Convidar pessoa"**, que abre a folha (celular) ou janela (computador) "Convidar pessoa": o texto "Gere um link e mande para a pessoa. Com ele, ela cria a própria conta. O link vale para uma conta só." e o botão principal "Gerar link". Gerado, aparece o link num campo só de leitura, o botão "Copiar link" (aviso "Link copiado. Mande para a pessoa.") e "Gerar outro link". Nova tela **Criar conta pelo convite** (`/convite/{código}`), no mesmo desenho da tela Entrar: "Formateca" com o ponto verde-limão, título "Crie a sua conta", texto "[Nome] convidou você para a Formateca.", campos Nome, Email e Senha (ajuda "Pelo menos 8 caracteres.") e o botão "Criar conta e entrar". Link usado ou inexistente: título "Convite indisponível", texto "Esse convite já foi usado ou não existe. Peça um link novo para quem te convidou." e o botão "Ir para Entrar". Os textos que falavam em "Cadastrar pessoa" e "senha inicial" saem; o texto da Equipe com uma pessoa só vira "Só você por enquanto. Convide a equipe para todo mundo mandar formatos."

Revisão 9 (pedidos da pessoa em 18/12/2026): vários formatos podem ter o mesmo nome (spec/dados.md); o link do Instagram continua sem repetir. A pessoa chegou a pedir a fila de categorias pelo nome do formato, viu e desistiu ("vamos filtrar aqui em cima pela dificuldade mesmo"): **a fila em cima do anel continua sendo o filtro por facilidade** da revisão 8. **Título embaixo do painel da frente com respiro** entre o nome, a linha da facilidade e os botões. Também a pedido da pessoa: **todos os painéis da roda carregam o player** e mostram a capa (os mais perto da frente primeiro), não só os dois vizinhos; e **o reflexo no chão mostra a capa**, como na referência (de cabeça para baixo, apagado e sumindo até 40% da altura). Como o navegador não espelha o conteúdo do Instagram, o reflexo é uma segunda cópia do player, que só carrega depois de todos os players de verdade; enquanto não carrega, fica o reflexo de vidro.

Revisão 8 (pedido da pessoa, repassado em 18/12/2026: "deixe o app igual à referência"): ajustes no anel da revisão 7 para ficar ainda mais perto da referência. (1) No lugar da fila de categorias da referência, uma **fila de filtro por facilidade** em cima do anel, no mesmo estilo: "Todos 73 · Fácil 25 · Média 30 · Difícil 18", o ativo em branco e seminegrito com o ponto verde-limão embaixo, os outros em cinza; trocar o filtro faz o anel girar para fora e voltar com os formatos daquela facilidade (filtro só na tela, sem mudar nada no servidor; na Minha coleção, conta só os guardados). (2) O nome do formato da frente, a facilidade e quem mandou, e os três pontinhos (Editar, Apagar) ficam **embaixo do painel da frente**, junto da contagem "01 de 73", do "Guardar" / "Na coleção" e do "Ver no Instagram". (3) No celular, o topo da Biblioteca e da Minha coleção fica enxuto: "Formateca" com o ponto verde-limão à esquerda e o círculo das iniciais à direita (o título da tela continua para leitor de tela). O @ do criador continua de fora (o app não guarda).

Revisão 7 (pedido da pessoa em 18/12/2026, ao ver a revisão 6): "te deu uma referência com os elementos prontos, é só aplicar e modelar para os nossos dados". A Biblioteca e a Minha coleção deixam de ser uma lista de cartões e passam a ser **o anel de vídeos da referência FOR-024 v1.1**: um anel 3D de painéis em pé, o da frente maior, os outros girando em volta, com reflexo no chão. Cada painel é um formato. O painel da frente é o player do Instagram do formato, recortado para mostrar só o vídeo, e toca ali mesmo (um toque no play do Instagram). Os painéis vizinhos (até dois de cada lado) mostram o próprio player recortado, que exibe a capa do post; os mais longe mostram o nome do formato num vidro escuro. Gira arrastando (com inércia), com a rodinha do mouse, com as setas do teclado, com os botões "Anterior" e "Próximo" ou tocando num painel do lado, que vem para a frente. Em cima do anel: a facilidade, quem mandou e quando, o nome do formato da frente em letras grandes e os três pontinhos (Editar formato, Apagar formato). Embaixo do painel da frente, como na versão 1.1 da referência: a contagem ("01 de 73"), o botão "Guardar" / "Na coleção" e o link "Ver no Instagram". Parado por 5 segundos, o anel balança de leve e o ponto de vista acompanha o mouse, como na referência (sem nada disso com "reduzir movimento"). Quando um vídeo está tocando, os outros painéis escurecem. Depois de mandar ou editar, o anel gira até o formato e o painel dele brilha em verde-limão por 3 segundos. Apagar e tirar da coleção (com "Desfazer") continuam iguais; o painel que sai some e o seguinte vem para a frente. No celular, o mesmo anel, maior (o painel da frente ocupa cerca de dois terços da largura), girando com o dedo. Fica de fora só a fila de categorias da referência (o app não tem categorias). Isso substitui, da revisão 2, a lista de cartões que se rola para baixo e as colunas no computador; continuam o vídeo tocando no próprio lugar, sem tela de detalhe, e um vídeo por vez.

Revisão 6 (pedido da pessoa em 18/12/2026, ao ver a revisão 5): "quero mudar o front pelo da referência". A revisão 5 traduziu a referência FOR-024 v1.1 para o tema claro e manteve a barra lateral, e quase nada mudou. Agora o app fica com a cara da referência: **fundo quase preto**, texto branco, verde-limão nos destaques, cartões com moldura de vidro e, no computador, **a barra de cima da referência** ("Formateca" à esquerda, Biblioteca, Minha coleção e Equipe no centro, "+ Mandar formato" em pílula de contorno à direita, e o círculo das iniciais com "Conectar IA" e "Sair"). Isso substitui a revisão 4 (só tema claro: agora é só o tema escuro da referência, também sem troca de tema) e a barra lateral do computador. Continua igual: as funções, os textos, o cartão com o vídeo do Instagram tocando nele (o player é branco por dentro e não dá para mudar), Mandar e Editar em janela (revisão 3), a barra inferior do celular e tudo de acessibilidade. Continua de fora o que o app não tem (anel 3D que gira, categorias, curtidas, perfil, a Equipe da referência). Detalhes em "Estilo > Revisão 6: a cara da referência"; onde a revisão 5 ou as seções abaixo dizem outra coisa sobre cor, fundo, navegação do computador ou desenho dos componentes, vale a revisão 6.

Revisão 5 (pedido da pessoa em 18/12/2026, depois da fase 6): "dar uma repaginada no nosso frontend" seguindo uma referência de design feita fora do projeto (tela "FOR-024 v1.1": fundo preto, verde-limão, fonte Plus Jakarta Sans, molduras de vidro arredondadas), com o aviso de que ela é só referência: o que existe nela e não existe no app fica de fora, e a Equipe dela (que não entendeu a nossa) é ignorada. Só o visual muda: telas, funções, textos, navegação e as revisões 2, 3 e 4 continuam valendo, inclusive o tema único claro. A referência foi traduzida para o claro: tinta quase preta no lugar do branco, o verde-limão dela como cor de destaque (o que está marcado ou guardado) e as formas dela (pílulas com contorno firme, cartão com moldura e vídeo de cantos arredondados, títulos grandes e apertados). Os detalhes, o que ficou de fora e o contraste de cada par novo estão em "Estilo > Revisão 5: a repaginada". Onde as seções abaixo dizem outra coisa sobre cor, fonte, cantos, sombras ou o desenho de um componente, vale a revisão 5. Onde spec/arquitetura.md fala da fonte Inter, vale a Plus Jakarta Sans, pelo mesmo caminho (pacote Fontsource, servido pelo próprio app).

Revisão 4 (pedido da pessoa ao testar a fase 3, 18/12/2026): "vamos só deixar o tema branco, sem o modo dark". A Formateca passa a ter um tema só, o claro (paleta clara abaixo). O modo escuro e a troca de tema saem: não há mais botão de tema na barra lateral nem item de tema no menu da conta. A paleta escura fica registrada mais abaixo só como histórico. Onde este documento ainda fala em "escuro" ou em troca de tema, vale esta revisão.

Revisão 3 (pedido da pessoa ao testar a onda 1.3, 18/12/2026): "os formulários podem ser modais, mandar formato e cadastrar pessoas" e "o seletor de tema pode ser mais discreto". Mandar formato (e Editar formato, quando chegar) deixa de ser uma tela cheia e abre numa janela por cima da lista: no computador, janela no centro de 480 px; no celular, folha que sobe de baixo, como Cadastrar pessoa. O endereço /mandar continua existindo (abre a janela por cima da Biblioteca), então o voltar do navegador fecha a janela. O seletor "Escuro / Claro" vira um botão discreto: no computador, um botão de ícone (lua ou sol) ao lado do "Sair", no pé da barra lateral; no celular, um item "Tema claro" / "Tema escuro" no menu da conta, como os outros itens. As seções abaixo já estão ajustadas.

Revisão 2: a pessoa pediu que não exista tela própria para cada formato. O vídeo passa a tocar num cartão grande na Biblioteca e na Minha coleção, e tudo (play, coleção, editar, apagar) acontece no cartão. A mesa refez a navegação, a arrumação das duas listas, o cartão, o que acontece depois de mandar ou editar, os estados do vídeo e as colunas no computador. O resto ficou como estava.

## Resumo para quem não é técnico

Ao abrir a Formateca, você cai direto na Biblioteca: uma sequência de cartões grandes, do formato mais novo para o mais antigo, cada um com o nome, a facilidade, quem mandou e o vídeo do Instagram já pronto para dar play ali mesmo, sem abrir outra tela. Para ver outro formato, é só continuar rolando; quando você dá play num vídeo, o que estava tocando para sozinho. Em cada cartão, o botão "Guardar" põe o formato na sua coleção, e os três pontinhos no canto guardam "Editar formato" e "Apagar formato". No celular, embaixo da tela fica uma barra com Biblioteca, Mandar (no meio, em destaque, para colar um link novo do Instagram) e Coleção; Equipe, tema e Sair ficam no círculo com as suas iniciais, lá em cima. O fundo é quase preto, com verde-limão só nos botões que importam, e você pode trocar para o modo claro no menu das iniciais ou, no computador, na barra lateral.

## Briefing

**Da entrevista**

* Situação de uso: a equipe de criadores de conteúdo usa principalmente no celular, rápido, entre uma gravação e outra; parte usa no computador.
* Quem usa: criadores de conteúdo, fluentes em Instagram e apps de vídeo no celular, não técnicos.
* Ação mais frequente: assistir o vídeo de um formato para reproduzir. Logo depois: mandar um formato novo (copia o link no Instagram, abre a Formateca, cola).
* Sensação pedida, nas palavras da pessoa: "o ponto central é ter menos atrito possível para assistir um formato, cadastrar um formato e tudo mais". Traduzido: rápido e simples, nada no caminho entre abrir, assistir e mandar.
* Pedido da revisão 2, nas palavras da pessoa: "o cartão tem que ser grande onde já tenha tudo ali, posso dar play sem precisar abrir a tela, na vdd nem precisa ter a tela dos itens, isso é um atrito". Traduzido: assistir na própria lista e seguir rolando para o próximo.
* Cores: modo escuro e modo claro, com troca; escuro como padrão (confirmado pela pessoa até ela dizer o contrário). Sem logo e sem cor de marca (a mesa escolheu a cor principal).
* Vídeo: vem de posts públicos do Instagram, mostrado pela incorporação oficial do post (o player do Instagram, com a moldura própria dele). A capa do post não está disponível sem serviço externo.

**Referência: app Edits (edição de vídeo da Meta/Instagram)**

O que foi aproveitado (só o jeito, nunca marca, nome, logo ou cores dele):

* Escuro elegante como padrão: fundo quase preto, texto branco e cinzas.
* Vídeo como protagonista: em cada cartão, o vídeo ocupa a largura toda e é a maior coisa da tela.
* Pouca coisa na tela: no cartão, só nome, facilidade, quem mandou e o botão da coleção; editar e apagar ficam nos três pontinhos.
* Barra inferior com poucos itens e o botão de criar (aqui, "Mandar") no meio, em destaque.
* Uma cor de destaque viva usada só nas ações principais.
* Cantos bem arredondados e respostas ao toque suaves e imediatas.

Também serve de jeito conhecido o feed do próprio Instagram, que a equipe usa todo dia: cabeçalho do post em cima, mídia embaixo, rolagem vertical de um item depois do outro. Não foi aproveitada nenhuma cor, ícone ou nome do Edits nem do Instagram.

## Princípios deste app

1. **Assistir sem sair da lista.** O vídeo toca no próprio cartão; para ver outro formato, a pessoa segue rolando. Nenhuma ação leva a uma tela de detalhe.
2. **Um vídeo tocando por vez.** Dar play num cartão para o vídeo que estava tocando em outro; vídeos que ficam longe da tela são descarregados.
3. **Do link ao formato em três toques.** Mandar formato tem só link, nome e facilidade, nessa ordem; o link se cola com o botão "Colar" dentro do campo, e a facilidade se escolhe com um toque.
4. **O que se usa todo dia fica à vista; o que é raro fica guardado.** No cartão: nome, facilidade, quem mandou e "Guardar" à vista; "Editar formato" e "Apagar formato" nos três pontinhos. Na casca do app: Biblioteca, Mandar e Coleção na barra; Equipe, tema e Sair no menu da conta.
5. **O botão principal nunca fica apagado.** "Mandar formato", "Entrar" e "Cadastrar pessoa" sempre respondem ao toque; se faltar algo, o app mostra o que falta embaixo do campo.

## Navegação

**Celular (largura menor que 1024 px)**

* Barra inferior fixa com 3 itens, nesta ordem: **Biblioteca**, **Mandar** (no centro, com a cor principal), **Coleção**. Cada item tem ícone e rótulo; o item ativo tem ícone preenchido e rótulo em negrito, além da cor.
* Topo de cada tela principal: título da tela à esquerda; à direita, o botão da conta (círculo com as iniciais da pessoa, 44 x 44 px). Ele abre uma folha que sobe de baixo com: nome e email da pessoa; **Equipe**; **Sair**. (Revisão 4: sem item de tema.)
* A barra inferior aparece em Biblioteca, Minha coleção e Equipe. Mandar formato abre numa folha por cima da tela, com "Fechar" (X) no topo e "Cancelar" embaixo do botão principal.
* Tocar no item ativo da barra (por exemplo, "Biblioteca" estando na Biblioteca) volta a lista para o topo, como nos apps de vídeo.

**Computador (largura de 1024 px ou mais)**

* Barra lateral fixa à esquerda, 248 px, de cima para baixo: nome "Formateca" em texto; botão principal **Mandar formato** em largura total; **Biblioteca**; **Minha coleção**; **Equipe**. No pé da barra: o botão **Sair** e, embaixo, o nome da pessoa com as iniciais. (Revisão 4: sem botão de tema.)
* O conteúdo fica à direita, com largura máxima de 1200 px.

**Comum aos dois**

* Tela que abre depois de entrar: Biblioteca.
* Cada tela tem endereço próprio, então o voltar do navegador e o gesto de voltar do celular funcionam sempre.
* Não existe tela de detalhe de um formato: tudo se faz no cartão.
* Como se volta: Mandar formato volta para onde a pessoa estava ("Cancelar"); editar volta para a lista de onde veio, na mesma posição de rolagem; Equipe volta pela barra (ou pela seta no celular).

## Telas

Ordem do uso diário. Entrar fica depois de Minha coleção porque a sessão fica aberta no aparelho e a pessoa raramente passa por ela.

### Biblioteca

* **Objetivo:** ver e assistir todos os formatos da equipe sem sair da tela. **Dispositivo principal:** celular.
* **Arrumação, de cima para baixo:**
  1. Topo (fixo ao rolar, 56 px): título "Biblioteca" (24 px, negrito) e, abaixo, "32 formatos" em texto secundário; à direita, o botão da conta (só no celular).
  2. Lista de cartões grandes de formato, do mais novo para o mais antigo, um embaixo do outro no celular. Cada cartão, de cima para baixo:
     * Linha 1: nome do formato (18 px, seminegrito, inteiro, sem cortar com reticências) à esquerda; botão "Mais opções" (três pontinhos) à direita.
     * Linha 2: selo de facilidade, "Ana · 12 dez." (quem mandou e quando) em texto secundário e, encostado à direita, o botão "Guardar" (ou "Na coleção").
     * O vídeo: a incorporação do post do Instagram na largura toda do cartão, colada às bordas, com a moldura do Instagram como ele manda.
  3. Barra inferior (celular).
* **Ação principal:** dar play no vídeo, no botão de play do próprio player, dentro do cartão. O vídeo de cada cartão começa a carregar sozinho quando o cartão chega perto da tela; dar play num vídeo para o que estava tocando.
* **Ações secundárias, no cartão:**
  * "Guardar" põe na coleção; o botão vira "Na coleção", com o marcador preenchido. Tocar de novo tira da coleção. Aviso: "Guardado na coleção" ou "Tirado da coleção".
  * "Mais opções" abre um menu com "Editar formato" e "Apagar formato" (em vermelho, com lixeira).
  * Na tela: "Mandar" no centro da barra inferior (celular) ou "Mandar formato" no topo da barra lateral (computador).
* **Vídeo carregando (no cartão):** o espaço do vídeo aparece reservado num bloco de proporção 4:5 na cor de superfície, com um indicador girando e "Carregando vídeo…"; o nome, a facilidade e os botões do cartão já aparecem e funcionam.
* **Erro do vídeo (no cartão):** se o post saiu do ar, ficou privado ou o player não apareceu em 10 segundos, o espaço do vídeo mostra: "Não deu para mostrar o vídeo. O post pode ter sido apagado ou ficado privado no Instagram." com os botões "Tentar de novo" e "Abrir no Instagram". O resto do cartão continua funcionando (dá para editar o link ou apagar o formato pelos três pontinhos).
* **Tela vazia:** título "A biblioteca está vazia"; texto "Achou um conteúdo bom no Instagram? Copie o link e mande o primeiro formato."; botão principal "Mandar formato"; link secundário "Cadastrar a equipe" (leva à tela Equipe, para o primeiro acesso).
* **Lista carregando:** 2 cartões-esqueleto (duas linhas de texto e o bloco 4:5).
* **Erro da lista:** "Não deu para carregar a biblioteca. Confira a internet e tente de novo." com o botão "Tentar de novo".
* **Confirmação antes de apagar:** janela de confirmação. Título: "Apagar "Antes e depois com corte seco"?"; texto: "Ele sai da biblioteca e da coleção de todo mundo. Não dá para desfazer."; botões "Apagar formato" (perigo) e "Cancelar" (secundário, que já vem com o foco). Depois de apagar, o cartão some da lista com uma animação curta, aparece o aviso "Formato apagado" e o foco vai para o nome do cartão seguinte.
* **Celular x computador:** no celular, uma coluna (cartão com largura máxima de 540 px, centralizado), barra inferior e botão da conta no topo. A partir de 720 px, 2 colunas; no computador, colunas de no mínimo 340 px, quantas couberem (2 com 1024 px de tela, 3 a partir de cerca de 1280 px), lidas da esquerda para a direita, do mais novo para o mais antigo, alinhadas pelo topo de cada linha. Os três pontinhos e o "Guardar" ficam iguais.

### Mandar formato

* **Objetivo:** cadastrar um formato novo ou editar um existente. **Dispositivo principal:** celular.
* **Onde abre (revisão 3):** numa janela por cima da tela em que a pessoa estava (Biblioteca por trás): janela no centro de 480 px no computador, folha que sobe de baixo no celular. O foco começa no campo do link.
* **Arrumação, de cima para baixo:**
  1. Topo da janela: título "Mandar formato" (ou "Editar formato") e o botão "Fechar" (X) à direita.
  2. Campo **Link do Instagram**, com o botão "Colar" dentro do campo, à direita. Ajuda embaixo: "No Instagram, toque em compartilhar e em Copiar link."
  3. Campo **Nome do formato**. Ajuda: "Como a equipe vai chamar esse formato. Ex.: Antes e depois com corte seco."
  4. **Facilidade de reproduzir**: três opções lado a lado, num só grupo: "Fácil", "Média", "Difícil". Nenhuma vem marcada.
  5. Botão principal em largura total: "Mandar formato" (ou "Salvar alterações" ao editar), logo abaixo do último campo, visível mesmo com o teclado aberto; embaixo dele, o botão secundário "Cancelar".
* **Ação principal:** "Mandar formato". Depois de salvar, a pessoa volta para a Biblioteca, no topo, com o cartão novo em primeiro lugar, destacado por uma borda na cor principal por 3 segundos e com o vídeo já carregando (assim ela vê na hora que o vídeo toca), e o aviso "Formato mandado para a biblioteca".
* **Ao editar:** "Salvar alterações" volta para a lista de onde veio (Biblioteca ou Minha coleção), na mesma posição de rolagem, com o cartão editado destacado da mesma forma e o aviso "Alterações salvas". Se o link mudou, o vídeo do cartão recarrega.
* **Ações secundárias:** "Cancelar" volta para onde estava, na mesma posição. Se algum campo foi preenchido ou mudado, pede confirmação: título "Descartar o formato?" (ou "Descartar as alterações?"), texto "O que você preencheu vai se perder.", botões "Descartar" (perigo) e "Continuar editando" (secundário, com o foco).
* **Validação:** o link é conferido assim que sai do campo (inclusive logo depois de "Colar"); o resto, ao tocar no botão. O foco vai para o primeiro campo com erro. Mensagens:
  * Link vazio: "Cole o link do post ou reel do Instagram."
  * Link que não é do Instagram: "Esse link não é de um post ou reel do Instagram. Copie o link pelo botão compartilhar do post."
  * Link repetido: "Esse formato já está na biblioteca com o nome "Antes e depois com corte seco"." com o link "Ver na biblioteca", que leva à Biblioteca rolada até esse cartão, destacado.
  * Nome vazio: "Dê um nome ao formato."
  * Facilidade sem escolha: "Escolha a facilidade de reproduzir."
  * Formato apagado por alguém enquanto era editado: "Esse formato não está mais na biblioteca. Alguém da equipe pode ter apagado." com o botão "Ver a biblioteca".
  * Falha ao salvar: aviso dentro da tela, acima do botão: "Não deu para salvar agora. Confira a internet e toque em Mandar formato de novo." Os campos continuam preenchidos.
* **Tela vazia:** é o próprio formulário vazio. **Carregando** (editar): esqueleto dos campos; ao salvar, o botão mostra um indicador girando e o texto "Mandando…" (ou "Salvando…") e não aceita um segundo toque.
* **Confirmação antes de apagar:** não se apaga nada aqui.
* **Celular x computador:** no celular, tela cheia sem barra inferior. No computador, a tela abre na área de conteúdo, com o formulário em uma coluna de até 520 px e a barra lateral visível.

### Minha coleção

* **Objetivo:** ver e assistir os formatos que a pessoa guardou para ela. **Dispositivo principal:** celular.
* **Arrumação, de cima para baixo:**
  1. Topo: título "Minha coleção" (24 px); abaixo, "Só você vê esta coleção · 8 formatos" em texto secundário; botão da conta à direita (celular).
  2. Os mesmos cartões grandes da Biblioteca, com o vídeo tocando no cartão; todos com o botão em "Na coleção". Ordem: o guardado por último primeiro.
  3. Barra inferior (celular), com "Coleção" ativo.
* **Ação principal:** dar play no vídeo, no próprio cartão. Mesmas regras de carregamento e de um vídeo por vez.
* **Ações secundárias, no cartão:** "Na coleção" tira da coleção: o cartão sai da lista e aparece o aviso "Tirado da coleção" com o botão "Desfazer". "Mais opções": "Editar formato" e "Apagar formato".
* **Vídeo carregando e erro do vídeo:** iguais aos da Biblioteca.
* **Tela vazia:** título "Sua coleção está vazia"; texto "Na Biblioteca, toque em Guardar num formato para ter aqui os que você quer reproduzir."; botão secundário "Ver a biblioteca".
* **Lista carregando:** 2 cartões-esqueleto.
* **Erro da lista:** "Não deu para carregar a sua coleção. Confira a internet e tente de novo." com "Tentar de novo".
* **Confirmação antes de apagar:** a mesma janela da Biblioteca, com o mesmo texto (apagar tira o formato da biblioteca, não só da coleção). Tirar da coleção não pede confirmação: pode ser desfeito pelo aviso.
* **Celular x computador:** iguais aos da Biblioteca (uma coluna no celular; 2 ou 3 colunas no computador).

### Entrar

* **Objetivo:** entrar na Formateca (ou criar o primeiro acesso). **Dispositivo principal:** celular.
* **Arrumação, de cima para baixo** (tudo centralizado, coluna de até 400 px):
  1. "Formateca" em texto (28 px, negrito), sem logo.
  2. Título: "Entrar".
  3. Campo **Email**.
  4. Campo **Senha**, com o botão "Mostrar" dentro do campo.
  5. Botão principal "Entrar", em largura total.
* **Primeiro acesso** (quando ainda não existe ninguém): título "Boas-vindas à Formateca"; texto "Crie o primeiro acesso. Depois você cadastra o resto da equipe."; campos **Nome**, **Email**, **Senha** (ajuda: "Pelo menos 8 caracteres."); botão "Criar acesso e entrar". Depois, cai na Biblioteca, já preenchida com os formatos da planilha (spec/importacao.md). (Assumido na etapa 6: corrigido o "cai na Biblioteca vazia", que contradizia spec/telas.md.)
* **Ações secundárias:** "Mostrar"/"Ocultar" a senha.
* **Carregando:** o botão mostra "Entrando…" e não aceita outro toque.
* **Erro:** acima do botão: "Email ou senha não conferem. Confira e tente de novo." Campos vazios: "Digite o seu email." / "Digite a sua senha." Sessão vencida: "Sua sessão terminou. Entre de novo."
* **Tela vazia e confirmação antes de apagar:** não se aplicam.
* **Celular x computador:** mesma arrumação; no computador, a coluna fica no centro da tela.

### Equipe

* **Objetivo:** ver quem tem acesso e dar acesso a uma pessoa nova. **Dispositivo principal:** celular (usada poucas vezes).
* **Arrumação, de cima para baixo:**
  1. Topo: seta "Voltar" (celular); título "Equipe" (24 px); abaixo, "Todo mundo aqui vê e mexe na biblioteca." em texto secundário.
  2. Botão principal "Cadastrar pessoa", em largura total no celular.
  3. Lista de pessoas, uma por linha (64 px): círculo com as iniciais, nome (16 px, seminegrito) e email embaixo (13 px, secundário). A própria pessoa tem a etiqueta "Você". Ordem alfabética.
* **Ação principal:** "Cadastrar pessoa". Abre uma folha (celular) ou janela (computador) com os campos **Nome**, **Email** e **Senha inicial** (ajuda: "Pelo menos 8 caracteres. Passe para a pessoa junto com o email.") e os botões "Cadastrar pessoa" e "Cancelar". Ao terminar, a folha fecha, a pessoa aparece na lista e o aviso diz: "Ana foi cadastrada. Passe para ela o email e a senha inicial."
* **Erros:** "Esse email já tem acesso à Formateca." embaixo do campo Email; "Digite um email válido, como nome@exemplo.com."; "A senha precisa ter pelo menos 8 caracteres."; falha geral: "Não deu para cadastrar agora. Confira a internet e tente de novo."
* **Tela vazia:** nunca fica vazia (a própria pessoa está nela). Com só uma pessoa: "Só você por enquanto. Cadastre a equipe para todo mundo mandar formatos."
* **Carregando:** 3 linhas-esqueleto.
* **Confirmação antes de apagar:** não há (remover pessoas está fora da primeira versão).
* **Celular x computador:** no celular, botão em largura total e formulário em folha inferior; no computador, o botão fica à direita do título e o formulário abre numa janela de 480 px.

## Componentes

Cada um é feito uma vez e usado em todas as telas.

**Botões** (altura 44 px, cantos totalmente arredondados, texto 15 px seminegrito, sempre com verbo)

* *Principal:* fundo na cor principal, texto na cor "texto sobre a principal". Um só por tela (ou por janela), fora dos cartões. Usado em "Mandar formato", "Entrar", "Cadastrar pessoa", "Salvar alterações".
* *Secundário:* fundo transparente, borda de 1 px na cor "borda de campo", texto na cor de texto. Usado em "Cancelar", "Tentar de novo", "Ver a biblioteca", "Abrir no Instagram".
* *Perigo:* fundo na cor de erro e texto na cor sobre ela, com ícone de lixeira. Usado só dentro da janela de confirmação ("Apagar formato", "Descartar"). Fora dela, apagar aparece como item de menu em vermelho com ícone.
* *De texto:* sem fundo nem borda, 44 px de altura, para "Cancelar" no topo, "Mostrar", "Colar", "Desfazer".
* *De ícone:* 44 x 44 px, ícone de 24 px, sempre com nome acessível ("Voltar", "Mais opções de Antes e depois com corte seco").
* Ao tocar: leve encolhimento (98%) e escurecimento em 100 ms. Ocupado: indicador girando e texto no gerúndio ("Mandando…"). Nunca desabilitado sem explicação.

**Botão da coleção** (no cartão)

* Pílula com ícone de marcador e texto, área de toque de 44 px de altura (desenho de 36 px).
* Fora da coleção: contorno de 1 px na cor "borda de campo", marcador de contorno, texto "Guardar".
* Na coleção: fundo "superfície elevada" (escuro) ou "fundo do selo" (claro), marcador preenchido na cor principal, texto "Na coleção".
* Para leitor de tela: botão "Guardar na coleção", marcado como pressionado ou não. Troca na hora, sem esperar o servidor; se a ação falhar, volta ao estado anterior e o aviso diz "Não deu para guardar na coleção. Tente de novo."

**Campos e formulários**

* Rótulo sempre visível acima do campo (14 px, seminegrito); nunca só o texto de exemplo dentro do campo.
* Campo com 44 px de altura, fundo transparente, borda de 1 px na cor "borda de campo", cantos de 12 px, texto de 16 px (evita o zoom automático do iPhone).
* Ajuda embaixo, em texto secundário de 13 px.
* Erro embaixo, no lugar da ajuda: ícone de alerta + texto na cor de erro; borda do campo passa a 2 px na cor de erro. O campo é marcado como inválido para leitores de tela.
* Foco: anel de 2 px na cor principal, com 2 px de folga.
* Teclado: Link do Instagram → teclado de endereço, sem correção nem maiúscula automática; Nome do formato → texto com maiúscula no começo da frase; Email → teclado de email, sem maiúscula automática; Senha → senha, com preenchimento automático do navegador permitido. A tecla Enter do teclado leva ao próximo campo e, no último, envia.
* *Escolha de facilidade:* grupo de 3 botões de escolha única, lado a lado, 44 px de altura, cada um com o texto e um medidor de 1, 2 ou 3 barrinhas. A opção marcada ganha fundo na cor principal, texto na cor sobre a principal e um ícone de confirmado (não depende só da cor). Funciona com as setas do teclado.

**Cartão de formato** (Biblioteca e Minha coleção)

* Bloco com fundo na cor de superfície (no claro, branco com borda decorativa), cantos de 16 px, largura máxima de 540 px.
* Cabeçalho com 12 px de espaço interno nas laterais e em cima, e 12 px até o vídeo:
  * Linha 1: nome do formato (18 px, seminegrito, quebra linha quantas vezes precisar, nunca cortado) e o botão de ícone "Mais opções" (44 x 44 px) à direita, alinhado à primeira linha do nome.
  * Linha 2: selo de facilidade, "Ana · 12 dez." em texto secundário de 13 px e o botão da coleção à direita. Se não couber, o botão da coleção desce para uma linha própria, à direita.
* Vídeo: a incorporação do Instagram colada às bordas do cartão, sem a legenda do post; os cantos de baixo acompanham o arredondado do cartão. Enquanto carrega ou quando falha, ocupa um bloco 4:5 com o estado no centro.
* O cartão não é um link: só o player, o botão da coleção e os três pontinhos respondem ao toque.
* Ao chegar de Mandar formato ou de editar, o cartão em questão ganha uma borda de 2 px na cor principal por 3 segundos (o aviso flutuante diz o que aconteceu; a borda só ajuda a achar).
* Cada cartão é um bloco com título para leitor de tela (o nome do formato), e o player tem o título "Vídeo do formato [nome]".

**Selo de facilidade**

* Pílula com 24 px de altura, fundo "superfície elevada" (escuro) ou "fundo do selo" (claro), texto de 13 px seminegrito ("Fácil", "Média", "Difícil") e o medidor de 1 a 3 barrinhas. Mesma cor para os três níveis: o texto diz o nível.

**Linha de pessoa** (Equipe)

* 64 px de altura: círculo de iniciais (40 px), nome e email, etiqueta "Você" quando for a própria pessoa. Sem linha divisória: espaço de 4 px entre as linhas.

**Avisos de sucesso e erro (aviso flutuante)**

* Faixa na cor "superfície elevada", cantos de 12 px, sombra, com ícone (confirmado na cor de sucesso; alerta na cor de erro), texto de 14 px e, quando houver, botão de texto "Desfazer" e o botão "Fechar".
* Posição: no celular, logo acima da barra inferior; no computador, embaixo, no centro da área de conteúdo.
* Fica 5 segundos; com "Desfazer", 8 segundos; pausa enquanto o mouse ou o foco estiver nele. É anunciado para leitor de tela sem roubar o foco.
* Usado para confirmar ações que deram certo e para erros de ações rápidas (guardar na coleção). Erros de formulário, de carregamento da lista e do vídeo aparecem no lugar, nunca no aviso flutuante.

**Aviso no lugar** (erro de carregamento da lista ou de envio)

* Bloco com ícone, texto na cor de texto, borda esquerda de 4 px na cor de erro (ou de alerta), fundo "superfície" e um botão secundário ("Tentar de novo").

**Estado do vídeo no cartão**

* Carregando: bloco 4:5 na cor "superfície elevada", indicador girando e "Carregando vídeo…" em texto secundário de 13 px.
* Erro: mesmo bloco, ícone de alerta na cor de alerta, texto de 14 px e os botões secundários "Tentar de novo" e "Abrir no Instagram", empilhados no celular.

**Janela de confirmação**

* Janela no centro, fundo "superfície elevada", cantos de 20 px, largura até 400 px, com fundo escurecido atrás. Título com a pergunta e o nome da coisa; texto com a consequência; botões: no celular, empilhados em largura total (perigo em cima, "Cancelar" embaixo); no computador, lado a lado à direita ("Cancelar" à esquerda, perigo à direita). O foco começa em "Cancelar"; Esc e tocar fora fecham sem fazer nada.
* Usada só para apagar formato e descartar formulário preenchido.

**Folha inferior** (celular)

* Sobe de baixo, fundo "superfície elevada", cantos de cima de 24 px, alça visual no topo, fecha arrastando para baixo, tocando fora ou no "Fechar". Usada no menu da conta e em "Cadastrar pessoa". No computador vira janela no centro ou menu suspenso.

**Menu "Mais opções"** (três pontinhos do cartão)

* Lista suspensa ancorada no botão; itens de 48 px com ícone e texto: "Editar formato" (lápis) e, por último, "Apagar formato" (lixeira, em vermelho). Fecha com Esc ou tocando fora; o foco volta aos três pontinhos.

**Barra de navegação**

* *Inferior (celular):* 64 px mais a área segura do aparelho, fundo da tela com uma linha fina em cima. Três itens de largura igual, cada um com ícone de 24 px e rótulo de 12 px. Item ativo: ícone preenchido, rótulo seminegrito, cor de texto; inativo: ícone de contorno, cor de texto secundário. O item central "Mandar" tem o ícone de mais dentro de uma pílula de 56 x 32 px na cor principal; o alvo de toque é a coluna toda.
* *Lateral (computador):* 248 px, itens de 44 px com ícone e rótulo; ativo com fundo "superfície", rótulo seminegrito e ícone preenchido.

**Esqueletos e estados vazios**

* Esqueleto: blocos na cor "superfície elevada" com o mesmo formato do conteúdo, piscando devagar (parado se a pessoa pediu menos movimento no aparelho).
* Estado vazio: ícone de 40 px em texto secundário, título de bloco, uma frase que convida, um botão.

## Estilo

**Clima:** escuro elegante como padrão, com fundo quase preto e uma cor de destaque verde-limão só nas ações principais. O modo claro segue a mesma arrumação, com fundo cinza bem claro e o verde mais escuro para manter o contraste. A moldura do player do Instagram tem as cores dele e aparece clara mesmo no modo escuro; o cartão em volta dá a moldura do app.

**Padrão e troca (revisão 4):** um tema só, o claro. Não há modo escuro nem troca de tema. (Antes: escuro como padrão, com troca no menu da conta e na barra lateral.)

### Revisão 6: a cara da referência (vale por cima de tudo o que vem depois nesta seção)

**Navegação no computador (1024 px ou mais).** No lugar da barra lateral, a barra de cima da referência, fixa ao rolar, com fundo de vidro escuro: "Formateca" (35 px, negrito, letras apertadas, com o ponto verde-limão) à esquerda; no centro, **Biblioteca**, **Minha coleção** e **Equipe** em texto (17 px), o ativo em branco com um traço de 1,5 px embaixo e os outros em cinza; à direita, o botão **+ Mandar formato** (pílula de 44 px com contorno branco; ao passar o mouse, enche de branco) e o círculo das iniciais, que abre um menu com o nome e o email, **Conectar IA** e **Sair**. O conteúdo fica embaixo, centralizado, até 1200 px. O título de cada tela ("Biblioteca", "73 formatos") continua, grande, logo abaixo da barra, sem ficar fixo.

**Celular.** Mesma arrumação de antes (topo com título e iniciais, barra inferior com Biblioteca, Mandar e Coleção), no escuro: topo e barra inferior de vidro escuro com desfoque; "Mandar" numa pílula verde-limão com o "+" escuro.

**Fundo.** Quase preto `#070707`, com o brilho suave no meio da tela da referência (um oval de `#1D1D1C` para `#101010` que some nas bordas), parado ao rolar.

**Paleta (revisão 6).**

| Papel | Cor | Uso |
|---|---|---|
| Fundo | `#070707` (com o brilho no meio, até `#1D1D1C`) | telas |
| Vidro do cartão | branco a 12% → 4% → 8% em diagonal sobre o fundo (no ponto mais claro, cerca de `#383838`), contorno de 1 px branco a 22%, sombra `0 18px 50px` preta a 55% | cartões de formato |
| Superfície elevada | `#161616` a 92% com desfoque, contorno de 1 px branco a 14% | janelas, folhas, menus, aviso flutuante, barras de vidro |
| Fundo do selo | branco a 10% | selo de facilidade, iniciais, esqueletos, vídeo carregando (`#171717`) |
| Texto | `#FFFFFF` | texto principal |
| Texto secundário | `#C9C9C9` | ajudas, quem mandou, contagens |
| Texto fraco | `#8F8F8F` | itens de navegação inativos (só sobre o fundo e as barras, nunca no cartão) |
| Borda de campo | `#8A8A8A` | campos, opções de facilidade desmarcadas |
| Contorno de botão | branco a 90% (≈ `#E6E6E6`) | botão secundário, "+ Mandar formato" da barra de cima |
| Principal (verde-limão) | `#C4EE52` | botão principal, "Guardar", item "Mandar", opção marcada, foco, ponto da marca |
| Texto sobre o verde-limão | `#10140A` | texto e ícones sobre o verde-limão |
| Alerta | `#FBBF24` | ícone e borda de alerta, erro do vídeo |
| Erro | `#FF7A7A` | texto e borda de erro, item "Apagar formato", botão de perigo (texto `#070707`) |

**Contraste conferido** (pior caso de cada fundo; mínimo 4,5 em texto normal, 3 em texto grande, ícones, bordas e contornos):

| Par | Razão |
|---|---|
| Texto branco / fundo; / ponto mais claro do cartão (`#383838`); / superfície elevada | 20,1; 11,7; 18,0 |
| Secundário `#C9C9C9` / fundo; / cartão; / superfície elevada | 12,1; 7,0; 10,9 |
| Fraco `#8F8F8F` / fundo; / brilho do meio (`#1D1D1C`) | 6,2; 5,2 |
| Texto branco / fundo do selo (pior, `#4A4A4A`) | 8,8 |
| Verde-limão / fundo; / cartão; / superfície elevada ("Na coleção", foco, ponto) | 15,0; 8,7; 13,5 |
| `#10140A` / verde-limão (botão principal, "Guardar", opção marcada) | 13,9 |
| Borda de campo `#8A8A8A` / fundo; / superfície elevada; / cartão | 5,8; 5,2; 3,3 |
| Contorno branco a 90% / fundo | 16,1 |
| Erro / fundo; / superfície elevada; / cartão | 7,9; 7,1; 4,6 |
| `#070707` / botão de perigo | 7,9 |
| Alerta / cartão; / vídeo carregando | 7,0; 10,7 |

**Componentes (revisão 6).**

* *Botão principal:* verde-limão com texto `#10140A` (como o "Mandar" e o "Guardar" da referência). *Secundário:* contorno de 1,5 px branco a 90%, texto branco; ao passar o mouse, enche de branco com texto escuro. *Perigo:* `#FF7A7A` com texto `#070707`.
* *Botão da coleção:* "Guardar" é a pílula verde-limão da referência; "Na coleção" fica transparente, com contorno e texto verde-limão e o marcador preenchido (o "guardado" da referência).
* *Cartão de formato:* moldura de vidro (vidro do cartão, acima), cantos de 19 px, 5 px de moldura em volta do vídeo, que tem cantos de 14 px; ao passar o mouse, o contorno clareia. Destacado (3 s): contorno de 2 px verde-limão com brilho verde.
* *Campos:* fundo branco a 8%, contorno `#8A8A8A`, cantos de 11 px, texto branco.
* *Escolha de facilidade:* pílulas de contorno; a marcada fica verde-limão com texto escuro e o confirmado.
* *Janelas, folhas, menus:* superfície elevada de vidro escuro, cantos de 22 px (janela) e 24 px (folha), sombra `0 30px 80px` preta a 60%.
* *Aviso flutuante:* vidro escuro, texto branco, ícone e "Desfazer" em verde-limão.
* *Links:* branco sublinhado; ao passar o mouse, verde-limão.
* *Foco:* anel de 2 px verde-limão, com 2 px de folga.
* *Tipografia:* a da revisão 5 (Plus Jakarta Sans), com o nome "Formateca" da barra de cima em 35 px e os itens dela em 17 px peso 500.

### Revisão 5: a repaginada (substituída pela revisão 6 nas cores, no fundo e na navegação do computador)

**De onde veio.** A referência "FOR-024 v1.1" (feita fora do projeto) mostra a Biblioteca como um anel 3D de vídeos sobre fundo preto, com o nome "Formateca" grande à esquerda, abas no centro, "+ Mandar formato" numa pílula de contorno à direita, filtros por categoria com um ponto verde-limão embaixo do ativo, painéis com moldura de vidro e cantos de 19 px, um "Guardar" verde-limão, um link sublinhado "Ver no Instagram" e uma folha "Mandar formato" com campos preenchidos e opções em pílula. Fonte Plus Jakarta Sans, pesos 400 a 700, títulos com letras apertadas.

**O que entrou (traduzido para o tema claro):**

* Fonte Plus Jakarta Sans no app inteiro, com as letras apertadas nos títulos e no nome "Formateca".
* Tinta quase preta (`#0A0A0A`) como cor principal: botão principal, item "Mandar" da barra inferior, contorno dos botões secundários e do "Guardar", foco e links. É o branco da referência, invertido.
* O verde-limão da referência (`#C4EE52`) como cor de destaque, sempre com texto escuro por cima ou sobre a tinta, nunca como texto sobre o claro: "Na coleção" (pílula verde-limão), opção de facilidade marcada, o "+" do item "Mandar" (verde-limão sobre a pílula preta), o ponto ao lado do item ativo na barra lateral e do nome "Formateca", o halo do cartão destacado e, no aviso flutuante escuro, o ícone de confirmado e o "Desfazer".
* Pílulas de contorno firme, como o "Mandar formato" da referência: botão secundário e "Guardar" com contorno de 1,5 px na tinta; ao passar o mouse, enchem de tinta com texto branco.
* Cartão com moldura, como os painéis de vidro: cartão branco de cantos de 22 px, com 6 px de moldura em volta do vídeo, que ganha cantos próprios de 16 px; sombra suave embaixo, para o cartão "flutuar" como os painéis. O vídeo continua sendo o player do Instagram, que não dá para estilizar por dentro.
* Títulos grandes e apertados: "Formateca" com 36 px (Entrar) e 26 px (barra lateral); título de tela com 28 px (celular) e 34 px (computador); nome no cartão e títulos de janela com 20 px em negrito.
* Contagens com números de largura igual, como o "01 de 12" da referência ("73 formatos").
* Aviso flutuante escuro (o que a referência é inteira): faixa quase preta, texto branco, ícone e "Desfazer" em verde-limão.
* Vidro nas barras: o topo fixo das telas e a barra inferior do celular ficam translúcidos, com desfoque, como a folha da referência.
* Janelas e folhas com cantos de 22 e 24 px e sombra mais funda, como a folha "Mandar formato" da referência.
* Campos brancos com cantos de 12 px (a referência usa 11 px e fundo preenchido).

**O que ficou de fora, e por quê:**

* Fundo preto e todo o clima escuro: a revisão 4 (pedido da pessoa) deixou só o tema claro. A referência foi traduzida para o claro; se a pessoa quiser o escuro de volta, é um pedido novo.
* O anel 3D de vídeos, o reflexo no chão, girar arrastando, as setas, o "clique no painel do lado", o balanço parado e o olho que segue o cursor: no app, cada formato é um vídeo do Instagram num cartão da lista, que toca ali mesmo (revisão 2); um anel com vários players do Instagram ao mesmo tempo não funcionaria.
* Os filtros por categoria ("Todos 74", "Checklist 12"...) e o ponto que desliza entre eles: na referência, o nome do formato é uma categoria com vários vídeos; no app, cada formato é um vídeo com nome próprio, e não há categorias nem filtros (spec/telas.md, funções adiadas). O ponto verde-limão ficou só como marca do item ativo.
* A contagem "01 de 12" e a faixa embaixo do painel: não há anel. O "Guardar" segue no cabeçalho do cartão (revisão 2, R2.3), e "Abrir no Instagram" segue no erro do vídeo.
* O botão branco de play no meio do vídeo e a barra de progresso: o play é o do próprio player do Instagram (R2.5).
* Perfil (@), curtidas e miniaturas dos vídeos: o app não guarda esses dados, e a capa do post não está disponível sem serviço externo.
* A tela Equipe da referência ("os vídeos de quem mandou"): a nossa Equipe é o cadastro de quem tem acesso e continua como está, só com o visual novo.
* O "Mandar formato" da referência com "Perfil" e escolha de categoria: o nosso tem link, nome e facilidade (princípio 3), e abre em janela (revisão 3).
* A barra de cima do computador com as abas no centro: a barra lateral continua (decisão aprovada, com "Conectar IA" e a conta no pé), com o visual da referência: nome grande, "Mandar formato" em pílula e o ponto verde-limão no item ativo.
* Atalhos de teclado da referência (1 a 9, G, Espaço): fora do escopo; o app segue com o teclado normal do navegador.
* Fonte pelo site do Google Fonts: entra pelo npm (Fontsource), sem depender de internet, como a Inter antes.

**Paleta (revisão 5).** Luminância (L) pela fórmula das WCAG; razões arredondadas para baixo.

| Papel | Cor | Uso |
|---|---|---|
| Fundo | `#F4F4F1` (L 0,903) | fundo das telas, barra lateral, topo (translúcido) |
| Superfície | `#FFFFFF` (L 1,0) | cartões, campos, menus, janelas, folhas, barra inferior (translúcida) |
| Fundo do selo | `#EDEDEA` (L 0,845) | selo de facilidade, iniciais, esqueletos, vídeo carregando, toque em itens de menu |
| Borda decorativa | `#E6E6E2` | contorno dos cartões, linhas das barras (decorativa) |
| Borda de campo | `#7A7A75` (L 0,193) | campos de texto, opções de facilidade desmarcadas, alça da folha |
| Tinta (texto e principal) | `#0A0A0A` (L 0,003) | texto, botão principal, pílula "Mandar", contorno do secundário e do "Guardar", foco, links, borda do cartão destacado |
| Texto sobre a tinta | `#FFFFFF` | texto do botão principal e do "Guardar" ao passar o mouse |
| Tinta ao passar o mouse | `#262626` | botão principal ao passar o mouse |
| Texto secundário | `#5E5E5A` (L 0,111) | ajudas, metadados, itens inativos, contagens |
| Destaque (verde-limão) | `#C4EE52` (L 0,735) | "Na coleção", facilidade marcada, "+" do Mandar, ponto do item ativo e da marca, halo do destaque, ícone e ação do aviso flutuante |
| Texto sobre o destaque | `#10140A` | texto e ícones sobre o verde-limão |
| Aviso flutuante | `#161616`, texto `#FFFFFF`, secundário `#A3A3A3`, erro `#FF8A80` | faixa do aviso flutuante |
| Alerta | `#8A5300` (L 0,116) | ícone e borda de alerta, ícone do erro do vídeo |
| Erro | `#B42318` (L 0,110) | texto e borda de erro, item "Apagar formato", botão de perigo (texto `#FFFFFF`) |

Contraste conferido par a par (mínimo: 4,5 para texto normal; 3 para texto grande, ícones, bordas de campo e contornos de botão):

| Par | Razão | Mínimo |
|---|---|---|
| Tinta / fundo | 17,9 : 1 | 4,5 |
| Tinta / superfície | 19,7 : 1 | 4,5 |
| Tinta / fundo do selo | 16,8 : 1 | 4,5 |
| Texto secundário / fundo | 5,9 : 1 | 4,5 |
| Texto secundário / superfície | 6,5 : 1 | 4,5 |
| Texto secundário / fundo do selo | 5,5 : 1 | 4,5 |
| Texto branco / botão principal (tinta) | 19,7 : 1 | 4,5 |
| Texto branco / tinta ao passar o mouse | 15,1 : 1 | 4,5 |
| Botão principal, contorno do secundário e do "Guardar", foco (tinta) / fundo | 17,9 : 1 | 3 |
| Os mesmos / superfície (cartão, janela) | 19,7 : 1 | 3 |
| Texto sobre o destaque / destaque ("Na coleção", facilidade marcada) | 13,9 : 1 | 4,5 |
| Destaque ("+" do Mandar) / tinta | 14,8 : 1 | 3 |
| Borda de campo / fundo | 3,9 : 1 | 3 |
| Borda de campo / superfície | 4,3 : 1 | 3 |
| Borda de campo / fundo do selo | 3,6 : 1 | 3 |
| Texto branco / aviso flutuante | 18,0 : 1 | 4,5 |
| Destaque (ícone de confirmado, "Desfazer") / aviso flutuante | 13,5 : 1 | 4,5 |
| Secundário do aviso ("Fechar") / aviso flutuante | 7,1 : 1 | 3 |
| Erro do aviso (ícone) / aviso flutuante | 7,9 : 1 | 3 |
| Erro (texto) / fundo | 5,9 : 1 | 4,5 |
| Erro (texto, item Apagar) / superfície | 6,5 : 1 | 4,5 |
| Texto branco / botão de perigo | 6,5 : 1 | 4,5 |
| Alerta (ícone, borda) / superfície | 6,3 : 1 | 3 |
| Alerta (ícone do erro do vídeo) / fundo do selo | 5,3 : 1 | 3 |

O verde-limão sobre o claro dá só 1,2 : 1 (fundo) e 1,3 : 1 (branco). Por isso ele nunca é texto, ícone sozinho ou contorno sobre o claro: é preenchimento de um botão que se identifica pelo texto escuro em cima (13,9 : 1), ou um enfeite que repete o que outra coisa já diz (o ponto do item ativo vem junto do negrito e do ícone preenchido; o halo do destaque vem junto da borda de tinta e do aviso escrito; o ponto da marca é só enfeite). Fundo escurecido atrás de janelas e folhas: tinta a 45%.

**Fontes (revisão 5).** Família única: **Plus Jakarta Sans** (variável, pesos 400 a 700), pelo pacote `@fontsource-variable/plus-jakarta-sans`, com números tabulares nas contagens.

| Tipo de texto | Tamanho / altura da linha | Peso | Espaço entre letras |
|---|---|---|---|
| Nome "Formateca" (Entrar, Sem conexão) | 36 / 44 px | 700 | −0,035 em |
| Nome "Formateca" (barra lateral) | 26 / 32 px | 700 | −0,035 em |
| Título de tela | 28 / 34 px no celular, 34 / 40 px no computador | 700 | −0,03 em |
| Título de bloco (nome no cartão, estados vazios, janelas) | 20 / 26 px | 700 | −0,02 em |
| Corpo, campos | 16 / 24 px | 400 | normal |
| Botões | 15 / 20 px | 600 | normal |
| Rótulos de campo, aviso flutuante, itens da barra lateral | 14 / 20 px (lateral: 15 / 20 px) | 600 (rótulo), 400 ou 500 (demais) | normal |
| Texto secundário, ajuda, erro de campo, selo, quem mandou | 13 / 18 px | 400 (selo: 600) | normal |
| Rótulos da barra inferior | 12 / 16 px | 500 (ativo: 700) | normal |

**Componentes (o que muda no desenho; o comportamento é o mesmo):**

* *Botões:* altura 44 px, pílula. Principal: tinta com texto branco; ao passar o mouse, `#262626`. Secundário: contorno de 1,5 px na tinta, texto na tinta; ao passar o mouse, enche de tinta com texto branco. Perigo: igual ao de antes. Ao tocar: encolhe para 98%, como antes.
* *Botão da coleção:* "Guardar" é uma pílula de contorno de 1,5 px na tinta (ao passar o mouse, enche de tinta); "Na coleção" é uma pílula verde-limão com o marcador preenchido e o texto em `#10140A`. O texto e o ícone continuam mudando, então não depende só da cor.
* *Cartão de formato:* branco, cantos de 22 px, borda decorativa de 1 px, sombra suave `0 1px 2px` + `0 18px 40px -28px`; 6 px de moldura em volta do vídeo, que tem cantos de 16 px; cabeçalho com 10 px de respiro dentro da moldura e 10 px até o vídeo; nome em 20 px negrito. Destacado (3 s): borda de 2 px na tinta e halo de 6 px em verde-limão.
* *Selo de facilidade:* igual, com a fonte nova.
* *Escolha de facilidade:* pílulas de 44 px com contorno de 1 px na borda de campo; a marcada fica verde-limão, com texto `#10140A` e o ícone de confirmado.
* *Campos:* fundo branco, borda de 1 px na borda de campo, cantos de 12 px; foco com o anel de tinta.
* *Topo das telas:* translúcido (fundo a 85%) com desfoque de 16 px; título grande e apertado; a contagem ("73 formatos") com números tabulares.
* *Barra lateral:* "Formateca" em 26 px com o ponto verde-limão; "Mandar formato" no botão principal (tinta); itens sem fundo, em texto secundário; o ativo fica na tinta, em seminegrito, com ícone preenchido e o ponto verde-limão à direita. Pé igual.
* *Barra inferior:* branca a 85%, com desfoque e a linha fina em cima; "Mandar" numa pílula de tinta com o "+" verde-limão; o ativo na tinta, com ícone preenchido e rótulo em negrito.
* *Aviso flutuante:* faixa `#161616`, cantos de 14 px, texto branco, ícone de confirmado e "Desfazer" em verde-limão, ícone de erro em `#FF8A80`, "Fechar" em `#A3A3A3`; o anel de foco aqui é verde-limão (a tinta não apareceria no escuro).
* *Janelas e folhas:* brancas, cantos de 22 px (janela) e 24 px (folha), sombra `0 30px 80px -20px` a 35% e uma linha de 1 px quase invisível em volta; título em 20 px negrito.
* *Menu "Mais opções" e aviso no lugar:* cantos de 14 px; o resto igual.
* *Links* ("Ver na biblioteca"): tinta, sublinhado com folga de 4 px, como o "Ver no Instagram" da referência.
* *Foco:* anel de 2 px na tinta, com 2 px de folga (verde-limão dentro do aviso flutuante escuro).

**Cantos e sombras (revisão 5):** botões, botão da coleção e selos em pílula; campos 12 px; avisos e menus 14 px; vídeo dentro do cartão 16 px; cartões e janelas 22 px; folhas 24 px nos cantos de cima. Sombras: cartão `0 1px 2px rgb(0 0 0 / 4%), 0 18px 40px -28px rgb(0 0 0 / 35%)`; camadas por cima (menus, janelas, folhas, aviso flutuante) `0 30px 80px -20px rgb(0 0 0 / 35%)` com a linha de 1 px a 4%. Espaçamentos, alturas, alvos de toque, colunas e movimento continuam os de antes.

### Paleta escura (histórico: saiu na revisão 4)

Luminância relativa (L) calculada pela fórmula das WCAG; razões arredondadas para baixo.

| Papel | Cor | Uso |
|---|---|---|
| Fundo | `#0B0B0D` (L 0,0034) | fundo das telas, barra inferior |
| Superfície | `#17171A` (L 0,0087) | cartões, aviso no lugar |
| Superfície elevada | `#222226` (L 0,0162) | folhas, janelas, menus, avisos flutuantes, selos, botão da coleção marcado, estado do vídeo, esqueletos |
| Borda decorativa | `#2C2C31` | linha fina da barra inferior e divisórias (decorativa, sem exigência de contraste) |
| Borda de campo | `#7A7A85` (L 0,197) | campos, botão secundário, botão da coleção desmarcado |
| Texto | `#F4F4F5` (L 0,905) | texto principal |
| Texto secundário | `#A1A1AA` (L 0,360) | ajudas, metadados, itens inativos |
| Principal | `#C6F135` (L 0,752) | botão principal, item "Mandar", opção marcada, marcador preenchido, destaque do cartão, foco, links |
| Texto sobre a principal | `#0B0B0D` | texto e ícones sobre a principal |
| Sucesso | `#4ADE80` (L 0,553) | ícone de confirmado nos avisos |
| Alerta | `#FBBF24` (L 0,579) | ícone e borda de alerta, ícone do erro do vídeo |
| Erro | `#FF7A7A` (L 0,366) | texto e borda de erro, item "Apagar formato", botão de perigo (com texto `#0B0B0D`) |

Contraste conferido (mínimo: 4,5 para texto normal; 3 para texto grande, ícones, bordas de campo e botões):

| Par | Razão | Mínimo |
|---|---|---|
| Texto / fundo | 17,8 : 1 | 4,5 |
| Texto / superfície | 16,2 : 1 | 4,5 |
| Texto / superfície elevada | 14,4 : 1 | 4,5 |
| Texto secundário / fundo | 7,6 : 1 | 4,5 |
| Texto secundário / superfície | 6,9 : 1 | 4,5 |
| Texto secundário / superfície elevada | 6,1 : 1 | 4,5 |
| Principal (botão, foco, item Mandar) / fundo | 15,0 : 1 | 3 |
| Principal (destaque do cartão) / superfície | 13,6 : 1 | 3 |
| Principal (marcador preenchido) / superfície elevada | 12,1 : 1 | 3 |
| Texto sobre a principal / principal | 15,0 : 1 | 4,5 |
| Borda de campo / fundo | 4,6 : 1 | 3 |
| Borda de campo (botão da coleção) / superfície | 4,2 : 1 | 3 |
| Borda de campo / superfície elevada | 3,7 : 1 | 3 |
| Erro (texto) / fundo | 7,7 : 1 | 4,5 |
| Erro (item Apagar no menu) / superfície elevada | 6,2 : 1 | 4,5 |
| Texto `#0B0B0D` / botão de perigo `#FF7A7A` | 7,7 : 1 | 4,5 |
| Botão de perigo / superfície elevada (janela) | 6,2 : 1 | 3 |
| Sucesso (ícone) / superfície elevada | 9,0 : 1 | 3 |
| Alerta (ícone, borda) / superfície elevada | 9,4 : 1 | 3 |

### Paleta clara (revisão 4; trocada pela paleta da revisão 5, acima)

| Papel | Cor | Uso |
|---|---|---|
| Fundo | `#F6F6F4` (L 0,920) | fundo das telas |
| Superfície | `#FFFFFF` (L 1,0) | cartões (com borda decorativa), barra inferior |
| Superfície elevada | `#FFFFFF` com sombra | folhas, janelas, menus, avisos flutuantes |
| Fundo do selo | `#ECECEA` (L 0,838) | selo de facilidade, botão da coleção marcado, estado do vídeo, esqueletos |
| Borda decorativa | `#E4E4E7` | contorno dos cartões e divisórias (decorativa) |
| Borda de campo | `#76767F` (L 0,183) | campos, botão secundário, botão da coleção desmarcado |
| Texto | `#141416` (L 0,0071) | texto principal |
| Texto secundário | `#5F5F68` (L 0,116) | ajudas, metadados, itens inativos |
| Principal | `#3F6B0E` (L 0,116) | botão principal, item "Mandar", opção marcada, marcador preenchido, destaque do cartão, foco, links |
| Texto sobre a principal | `#FFFFFF` | texto e ícones sobre a principal |
| Sucesso | `#166534` (L 0,097) | ícone de confirmado |
| Alerta | `#8A5300` (L 0,116) | ícone e borda de alerta, ícone do erro do vídeo |
| Erro | `#B42318` (L 0,110) | texto e borda de erro, item "Apagar formato", botão de perigo (com texto `#FFFFFF`) |

Contraste conferido:

| Par | Razão | Mínimo |
|---|---|---|
| Texto / fundo | 17,0 : 1 | 4,5 |
| Texto / superfície | 18,3 : 1 | 4,5 |
| Texto / fundo do selo | 15,5 : 1 | 4,5 |
| Texto secundário / fundo | 5,8 : 1 | 4,5 |
| Texto secundário / superfície | 6,3 : 1 | 4,5 |
| Texto secundário / fundo do selo | 5,3 : 1 | 4,5 |
| Principal (botão, foco, link) / fundo | 5,8 : 1 | 3 (4,5 como link) |
| Principal (destaque do cartão) / superfície | 6,3 : 1 | 3 |
| Principal (marcador preenchido) / fundo do selo | 5,3 : 1 | 3 |
| Texto sobre a principal / principal | 6,3 : 1 | 4,5 |
| Borda de campo / fundo | 4,1 : 1 | 3 |
| Borda de campo (botão da coleção) / superfície | 4,5 : 1 | 3 |
| Erro (texto) / fundo | 6,0 : 1 | 4,5 |
| Erro (texto, item Apagar) / superfície | 6,5 : 1 | 4,5 |
| Texto branco / botão de perigo | 6,5 : 1 | 4,5 |
| Botão de perigo / superfície (janela) | 6,5 : 1 | 3 |
| Sucesso (ícone) / superfície | 7,1 : 1 | 3 |
| Alerta (ícone, borda) / superfície | 6,3 : 1 | 3 |
| Alerta (ícone do erro do vídeo) / fundo do selo | 5,3 : 1 | 3 |

Fundo escurecido atrás de janelas e folhas: preto a 60% (escuro) e preto a 40% (claro).

### Fontes (até a revisão 4; a fonte agora é a Plus Jakarta Sans, ver revisão 5)

Família única: **Inter**, pesos 400, 500, 600 e 700, com números tabulares nas contagens.

| Tipo de texto | Tamanho / altura da linha | Peso |
|---|---|---|
| Nome "Formateca" (Entrar, barra lateral) | 28 / 34 px (Entrar), 20 / 28 px (lateral) | 700 |
| Título de tela | 24 / 30 px no celular, 28 / 34 px no computador | 700 |
| Título de bloco (nome no cartão, estados vazios, janelas) | 18 / 24 px | 600 |
| Corpo, campos | 16 / 24 px | 400 |
| Botões | 15 / 20 px | 600 |
| Rótulos de campo, aviso flutuante, texto do erro do vídeo | 14 / 20 px | 600 (rótulo), 400 (demais) |
| Texto secundário, ajuda, erro de campo, selo, quem mandou | 13 / 18 px | 400 (selo: 600) |
| Rótulos da barra inferior | 12 / 16 px | 500 (ativo: 600) |

### Cantos, sombras, espaçamento, ícones e movimento (cantos e sombras: ver revisão 5)

* **Cantos:** botões, botão da coleção e selos totalmente arredondados (pílula); campos e avisos 12 px; cartões 16 px; janelas 20 px; folhas 24 px nos cantos de cima.
* **Sombras:** no escuro, nenhuma; a profundidade vem da superfície mais clara. No claro, só para camadas por cima: folhas, janelas, menus e avisos flutuantes com `0 8px 24px rgba(0,0,0,0.12)`. Cartões no claro usam borda decorativa, sem sombra.
* **Espaçamento** (múltiplos de 4 px): 4, 8, 12, 16, 24, 32, 48. Margem lateral: 16 px no celular (12 px em telas com menos de 360 px, para o player do Instagram caber), 24 px entre 720 e 1023 px, 32 px no computador. Espaço entre cartões: 24 px (o cartão é grande e precisa de respiro para não emendar com o próximo). Dentro do cabeçalho do cartão: 8 px entre as linhas. Entre campos: 24 px.
* **Ícones:** traço de contorno com pontas arredondadas, 24 px, traço de cerca de 1,75 px; versão preenchida para estado ativo (item da barra ativo, marcador na coleção). Uma só biblioteca, no mesmo estilo.
* **Movimento:** respostas ao toque em 100 ms; folhas e janelas entram em 200 a 250 ms com desaceleração; aviso flutuante sobe em 200 ms; cartão apagado ou tirado da coleção some em 200 ms; a borda de destaque some em 300 ms depois de 3 segundos. Com "reduzir movimento" ligado no aparelho, tudo aparece e some sem deslizar.

## Escala

* Corpo: 16 px (campos e textos corridos); 14 px nos rótulos e avisos.
* Texto secundário: 13 px; rótulos da barra inferior: 12 px. Nada abaixo de 12 px.
* Título de tela: 24 px no celular, 28 px no computador.
* Título de bloco: 18 px (inclui o nome do formato no cartão).
* Botões e campos: 44 px de altura.
* Celular: nada tocável com menos de 44 x 44 px (três pontinhos, botão da coleção, botões de ícone, opções de facilidade, itens da barra com 64 px de altura, itens de menu com 48 px).

## Textos do app

**Tom:** curto, direto e de colega de equipe; frases no "você", sem jargão técnico, no vocabulário da pessoa: "formato", "biblioteca", "mandar", "facilidade", "link", "vídeo", "coleção", "reproduzir". Botões começam com verbo.

**Nomes dos botões principais**

* Mandar formato (barra inferior: "Mandar")
* Salvar alterações
* Guardar / Na coleção (para leitor de tela: "Guardar na coleção")
* Editar formato
* Apagar formato
* Entrar / Criar acesso e entrar
* Cadastrar pessoa
* Colar, Cancelar, Tentar de novo, Abrir no Instagram, Desfazer, Sair

**Modelos de mensagem**

* *Erro:* "[O que aconteceu]. [Como resolver]." Ex.: "Não deu para salvar agora. Confira a internet e toque em Mandar formato de novo." / "Não deu para mostrar o vídeo. O post pode ter sido apagado ou ficado privado no Instagram."
* *Campo obrigatório:* "[Verbo] [o que falta]." Ex.: "Dê um nome ao formato." / "Cole o link do post ou reel do Instagram."
* *Tela vazia:* título "[Lugar] está vazia" + uma frase que diz o que fazer + botão com verbo. Ex.: "A biblioteca está vazia" / "Achou um conteúdo bom no Instagram? Copie o link e mande o primeiro formato." / [Mandar formato].
* *Confirmação:* título "[Verbo] "[nome]"?" + consequência + "Não dá para desfazer." quando for o caso; o botão de perigo repete o verbo ("Apagar formato"), o outro é "Cancelar".
* *Sucesso:* "[Coisa] [particípio]." Ex.: "Formato mandado para a biblioteca", "Alterações salvas", "Guardado na coleção", "Tirado da coleção", "Formato apagado".

## Acessibilidade

* Contraste mínimo de 4,5 : 1 em texto normal e de 3 : 1 em texto grande, ícones, bordas de campo e botões, conferido nas duas paletas (tabelas acima).
* Foco visível em tudo que se toca ou se usa pelo teclado: anel de 2 px na cor principal, com 2 px de folga. Ao trocar de tela, o foco vai para o título da tela; ao fechar uma janela ou menu, volta para o botão que o abriu; depois de apagar um cartão, vai para o nome do cartão seguinte.
* Nada informado só por cor: item ativo da barra tem ícone preenchido e negrito; o botão da coleção muda o texto ("Guardar" / "Na coleção") e o ícone; opção de facilidade marcada tem ícone de confirmado; erros têm ícone e texto; apagar tem ícone de lixeira e a palavra; o destaque do cartão novo vem junto com o aviso escrito.
* Rótulo visível em todo campo, ligado ao campo; ajuda e erro ligados ao campo para leitor de tela. Botões de ícone com nome acessível que inclui o nome do formato ("Mais opções de [nome]"), para não ficar uma lista de "Mais opções" iguais.
* Cada cartão é um bloco com título (o nome do formato), para quem usa leitor de tela pular de formato em formato pelos títulos; o player tem o título "Vídeo do formato [nome]".
* Texto aumenta até 200% sem quebrar a tela: medidas em unidades relativas; o nome quebra linha em vez de sumir; o botão da coleção desce de linha quando não cabe.
* Alvos de toque de no mínimo 44 x 44 px no celular, com pelo menos 8 px entre alvos vizinhos.
* Avisos flutuantes anunciados sem roubar o foco, com tempo pausável; erros de formulário anunciados ao enviar.
* Respeita "reduzir movimento" do aparelho.
* A acessibilidade dentro do player (legendas, controles) é do Instagram.

## Decisões da mesa

### Revisão 2, pedido da pessoa: vídeo no cartão, sem tela própria de cada formato

**O pedido.** A pessoa disse que abrir um item em outra tela, assistir, voltar para a lista e abrir outro é atrito: "o cartão tem que ser grande onde já tenha tudo ali, posso dar play sem precisar abrir a tela". spec/telas.md já foi mudado: não existe mais tela de detalhe; Biblioteca e Minha coleção mostram cartões grandes com o vídeo tocando no próprio cartão, nome, facilidade, quem mandou e coleção; play, coleção, editar e apagar ficam no cartão; o vídeo carrega quando o cartão chega perto da tela e toca um por vez. A mesa acatou o pedido e refez só o que ele mexe.

**R2.1. Navegação**

* Interação para celular: a barra de 3 itens continua; sem tela de detalhe, ela fica visível o tempo todo nas listas, o que é melhor.
* Usabilidade: tocar no item ativo da barra deve voltar ao topo, porque a lista ficou longa (um cartão por tela no celular).
* **Decisão:** mantida a barra (Biblioteca, Mandar, Coleção) e o menu da conta; incluído "tocar no item ativo volta ao topo". **Por quê:** é o comportamento dos apps de vídeo que a equipe já usa. Ninguém perdeu.

**R2.2. Tamanho e proporção do cartão**

* Visual: o cartão é o vídeo; a proporção é a do player do Instagram, na largura toda, sem caixa extra em volta.
* Interação para celular: no celular, uma coluna, um cartão por vez na tela, como num feed; duas colunas deixariam o player pequeno demais (o player do Instagram pede cerca de 326 px de largura).
* Usabilidade: sem tela de detalhe, o nome não pode ser cortado com reticências, senão nunca se lê inteiro.
* Acessibilidade: o espaço do vídeo precisa ficar reservado enquanto carrega, para a lista não pular embaixo do dedo.
* **Decisão:** uma coluna no celular, cartão de até 540 px; o vídeo colado às bordas, com a altura que o player do Instagram define; enquanto carrega ou falha, um bloco 4:5 reserva o lugar; nome inteiro, quebrando linha. **Por quê:** é o jeito do feed do Instagram, que a equipe usa todo dia, e o player precisa da largura. **Perdeu:** nada; a grade de cartões pequenos da primeira versão saiu porque cada cartão agora carrega um player.

**R2.3. Onde ficam nome, facilidade, quem mandou e a coleção**

* Interação para celular: "Guardar" embaixo do vídeo, porque é ali que a pessoa decide depois de assistir.
* Usabilidade: embaixo do vídeo fica a barra do próprio Instagram, com curtir, comentar, compartilhar e o marcador de salvar do Instagram; um "Guardar" nosso logo abaixo seria confundido com o "salvar" do Instagram.
* Visual: tudo do app num cabeçalho só, em cima do vídeo, como o cabeçalho de um post; o vídeo fica inteiro, sem nada nosso por cima.
* Redatora: o botão precisa de texto ("Guardar" / "Na coleção"), não só o ícone de marcador, justamente para não parecer o do Instagram.
* **Decisão:** cabeçalho em cima do vídeo: linha 1 com nome e três pontinhos; linha 2 com facilidade, "Ana · 12 dez." e o botão "Guardar" com texto. **Por quê:** separa claramente o que é do app do que é do Instagram e segue o jeito do cabeçalho de post. **Perdeu:** "Guardar" embaixo do vídeo (interação), por causa da confusão com o salvar do Instagram; a pessoa vê o nome e a facilidade antes de dar play e pode guardar sem rolar.

**R2.4. Editar e apagar sem poluir o cartão**

* Visual: três pontinhos no canto do cartão, como nos posts do Instagram.
* Usabilidade: dentro do menu, os itens com texto e ícone ("Editar formato", "Apagar formato"), apagar em vermelho e por último.
* Acessibilidade: cada três pontinhos precisa dizer de qual formato é, senão o leitor de tela lê dezenas de "Mais opções" iguais.
* **Decisão:** três pontinhos no canto de cima do cartão, iguais no celular e no computador, com "Editar formato" e "Apagar formato"; nome acessível "Mais opções de [nome]"; apagar com a mesma janela de confirmação. **Por quê:** editar e apagar são raros e não podem competir com o vídeo. **Perdeu:** botões visíveis de editar e apagar no computador (proposto pela moderadora por haver espaço), porque o cartão no computador tem a mesma largura do celular e a consistência entre os dois vale mais.

**R2.5. Play e um vídeo por vez**

* Usabilidade: uma capa do app com um botão de play grande, que só carrega o player ao tocar; assim o app controla o "um por vez".
* Interação para celular: isso vira dois toques (o da capa e o do play do Instagram, que não toca sozinho); atrito é exatamente o que a pessoa pediu para tirar.
* Especialista em acessibilidade: o carregamento automático não pode empurrar a lista; com o lugar reservado, tudo bem.
* **Decisão:** o player carrega sozinho quando o cartão chega perto da tela, e o play é o do próprio player, num toque só; ao dar play num cartão, o que estava tocando para; players longe da tela são descarregados, guardando a altura. **Por quê:** um toque para assistir, como pediu a pessoa; o "um por vez" fica com o app, por trás. **Perdeu:** a capa com play próprio (usabilidade), porque dobra os toques.

**R2.6. Depois de mandar ou editar**

* Interação para celular: depois de mandar, voltar para a Biblioteca, no topo, com o cartão novo em primeiro.
* Usabilidade: o cartão novo precisa mostrar o vídeo já carregando, para a pessoa ver na hora se o link toca.
* Redatora: aviso "Formato mandado para a biblioteca"; ao editar, "Alterações salvas".
* Visual: um destaque curto na borda do cartão para o olho achar qual mudou.
* **Decisão:** mandar volta à Biblioteca no topo, com o cartão novo em primeiro, borda na cor principal por 3 segundos, vídeo carregando e aviso; editar volta à lista de onde veio, na mesma posição, com o cartão editado destacado e aviso. O erro de link repetido ganhou o link "Ver na biblioteca", que rola até o cartão do formato que já existe. **Por quê:** a pessoa confirma o resultado sem procurar. Ninguém perdeu.

**R2.7. Estados do vídeo dentro do cartão**

* Usabilidade: o erro do vídeo não pode travar o cartão: a pessoa tem que conseguir corrigir o link ou apagar.
* Redatora: o erro diz o motivo provável (post apagado ou privado) e dá a saída ("Abrir no Instagram").
* **Decisão:** carregando e erro aparecem no lugar do vídeo, no bloco 4:5; o resto do cartão segue funcionando. **Por quê:** cada cartão é independente; um post quebrado não atrapalha os outros.

**R2.8. Colunas no computador**

* Visual: 3 colunas em mosaico, sem buracos, encaixando cartões de alturas diferentes.
* Usabilidade: mosaico embaralha a ordem (a leitura desce por coluna), e a regra é do mais novo para o mais antigo.
* Interação para celular: no computador, uma coluna só desperdiça a tela; parte da equipe usa lá para revisar vários formatos.
* **Decisão:** grade de colunas de no mínimo 340 px, lida da esquerda para a direita, alinhada pelo topo de cada linha: 1 coluna até 719 px, 2 a partir de 720 px (inclusive com 1024 px de tela e barra lateral), 3 a partir de cerca de 1280 px. **Por quê:** mantém a ordem pela data e mostra mais formatos por vez. **Perdeu:** o mosaico (visual), porque bagunça a ordem; os pequenos vãos entre cartões de alturas diferentes são aceitos.

### Decisões da primeira rodada que continuam valendo

**1. Navegação.** Usabilidade queria 4 itens com Equipe visível; interação e visual queriam 3. **Ficou:** 3 itens no celular (Biblioteca, Mandar no centro, Coleção), Equipe/tema/Sair no menu da conta, barra lateral no computador com Equipe visível. **Por quê:** Equipe se usa quase só no primeiro acesso, e para isso há o link "Cadastrar a equipe" na Biblioteca vazia.

**2. Cor e clima.** Visual queria a mesma cor viva nos dois modos; acessibilidade mostrou que o verde-limão sobre fundo claro dá cerca de 1,3 : 1; usabilidade queria seguir o modo do aparelho. **Ficou:** escuro como padrão, troca manual, verde-limão `#C6F135` no escuro e `#3F6B0E` no claro, facilidade sem cores próprias. **Por quê:** é o clima da referência e passa no contraste. A pessoa confirmou o escuro como padrão.

**3. Formulários.** Interação queria a facilidade já marcada como "Fácil" e o botão fixo no pé; usabilidade queria nada marcado e o link conferido logo ao colar. **Ficou:** link, nome e facilidade nessa ordem; "Colar" no campo; link conferido ao sair do campo; facilidade sem nada marcado; botão logo abaixo do último campo. **Por quê:** valor pré-marcado encheria a biblioteca de "Fácil" por descuido; com 3 campos o botão aparece mesmo com o teclado aberto.

**4. Avisos, erros e confirmações.** Moderadora queria "Desfazer" no lugar de confirmação; redatora e a regra de telas.md pediam confirmação para apagar. **Ficou:** erros de formulário, de lista e de vídeo no lugar; sucesso em aviso flutuante; janela de confirmação só para apagar formato e descartar formulário preenchido; "Desfazer" no aviso de tirar da coleção. **Por quê:** apagar é irreversível e afeta todo mundo; tirar da coleção é reversível e só afeta a pessoa.

### Revisão cruzada

* **Acessibilidade, contraste:** cálculo de cabeça pela fórmula das WCAG, par a par (tabelas em Estilo). Correções feitas na primeira rodada e mantidas:
  * Texto secundário escuro proposto `#71717A` dava 3,2 : 1 sobre a superfície elevada; trocado por `#A1A1AA` (6,1 : 1).
  * Borda de campo clara proposta `#D4D4D8` dava 1,4 : 1 sobre o branco; trocada por `#76767F` (4,5 : 1 sobre o branco, 4,1 : 1 sobre o fundo).
  * Principal claro proposto `#4D7C0F` dava 4,6 : 1 como link sobre o fundo (menos de 0,3 acima de 4,5); escurecido para `#3F6B0E` (5,8 : 1).
  * Sucesso claro proposto `#15803D` dava 4,6 : 1 sobre o fundo; escurecido para `#166534` (6,5 : 1 ou mais).
  * Alerta claro proposto `#A16207` dava 4,5 : 1 sobre o fundo; escurecido para `#8A5300` (5,8 : 1).
  * Pares novos da revisão 2, conferidos sem correção: marcador preenchido sobre o botão marcado (12,1 : 1 no escuro, 5,3 : 1 no claro), borda do botão "Guardar" sobre o cartão (4,2 : 1 e 4,5 : 1), destaque do cartão sobre o cartão (13,6 : 1 e 6,3 : 1), texto secundário sobre o fundo do selo no claro (5,3 : 1), ícone de alerta do erro do vídeo sobre o bloco (9,4 : 1 e 5,3 : 1).
  * Barrinhas vazias do medidor de facilidade ficam abaixo de 3 : 1, mas são decorativas: o texto do selo diz o nível.
* **Acessibilidade, outros:** pediu título em cada cartão para navegar por títulos, nome acessível com o nome do formato nos três pontinhos e no player, e o foco indo para o cartão seguinte depois de apagar (incluídos).
* **Usabilidade:** pediu "Só você vê esta coleção" na Minha coleção (mantido), o link "Ver na biblioteca" no erro de link repetido (incluído) e que o cartão com erro de vídeo continue editável (incluído).
* **Interação para celular:** pediu que editar e cancelar voltem para a mesma posição de rolagem (incluído) e margem de 12 px em telas com menos de 360 px, para o player caber (incluído).
* **Visual:** pediu 24 px entre cartões, para um cartão grande não emendar no outro, e nenhuma sombra nos cartões no escuro (incluídos). Aceitou a moldura clara do Instagram dentro do cartão escuro, já que o app não pode mudá-la.
* **Redatora:** "Guardar" no cartão (curto, cabe ao lado da facilidade) com o nome acessível completo "Guardar na coleção"; texto da coleção vazia trocado para "toque em Guardar num formato". Sem objeções restantes.
* **Moderadora:** conferiu que nenhuma função foi criada nem tirada e que não sobrou nenhuma tela de detalhe. Mesa sem objeções.

## Pesquisa

Três buscas na primeira rodada, usadas para conferir a referência, o comportamento da incorporação do Instagram e o limite de itens da barra inferior. A revisão 2 não fez buscas novas.

* Edits (app) na Wikipédia: https://en.wikipedia.org/wiki/Edits_(app)
* Edits na App Store: https://apps.apple.com/us/app/id6738967378
* Design na Meta, sobre o Edits: https://www.meta.com/design-at-meta/blog/Brett-Westervelt-on-what-fuels-the-future-of-creativity/
* Análise do Edits (Planoly): https://planoly.com/blog/instagrams-edits-app-review
* Incorporação de post do Instagram (documentação oficial; o post incorporado se adapta à largura do contêiner e a altura varia): https://developers.facebook.com/docs/instagram-platform/oembed
* Barra de navegação inferior, de 3 a 5 destinos (Material Design): https://material.io/components/bottom-navigation
* Barra de navegação (Android Developers): https://developer.android.com/develop/ui/compose/components/navigation-bar

## Assumido

* Cor principal verde-limão (`#C6F135` no escuro, `#3F6B0E` no claro), já que não há cor de marca; nenhuma cor da Meta, do Instagram ou do Edits.
* Sem logo: o nome "Formateca" aparece em texto.
* Troca de tema manual (Escuro / Claro), sem opção de seguir o aparelho; a escolha fica guardada no aparelho. (O escuro como padrão foi confirmado pela pessoa.)
* Cartão grande com o vídeo: uma coluna no celular (até 540 px), 2 colunas a partir de 720 px, 3 a partir de cerca de 1280 px, em ordem da esquerda para a direita, sem mosaico.
* Cabeçalho do cartão em cima do vídeo (nome e três pontinhos; facilidade, quem mandou, data curta e "Guardar"); nada do app embaixo do vídeo, para não confundir com a barra do Instagram.
* Nome do formato inteiro no cartão, sem corte.
* Editar e apagar nos três pontinhos do cartão, também no computador.
* O player carrega sozinho quando o cartão chega perto da tela; o play é o do próprio player; ao dar play num cartão, o vídeo que tocava em outro para (volta ao começo); players longe da tela são descarregados.
* Enquanto o vídeo carrega ou quando falha, um bloco 4:5 reserva o lugar no cartão.
* Erro do vídeo quando o player não aparece em 10 segundos, com "Tentar de novo" e "Abrir no Instagram"; o cartão continua editável.
* O vídeo aparece sem a legenda do post; a moldura do Instagram não é escondida nem recolorida (no escuro, ela aparece clara).
* Depois de mandar, volta para a Biblioteca no topo com o cartão novo destacado por 3 segundos; depois de editar, volta para a lista de onde veio, na mesma posição, com o cartão destacado.
* No erro de link repetido, o link "Ver na biblioteca" rola até o cartão do formato que já existe.
* Tocar no item ativo da barra inferior volta a lista para o topo.
* Botão "Colar" no campo de link só nos navegadores que permitem ler a área de transferência.
* Facilidade com três níveis: Fácil, Média, Difícil, sem valor marcado de início.
* Confirmação para descartar um formulário preenchido ao tocar em "Cancelar".
* "Desfazer" no aviso de tirar da coleção (Minha coleção); sem "Desfazer" ao apagar formato.
* Sair não pede confirmação.
* Senha com pelo menos 8 caracteres (primeiro acesso e cadastro de pessoa).
* A sessão fica aberta no aparelho até a pessoa sair; quando vence, aparece "Sua sessão terminou. Entre de novo."
* Minha coleção ordena pelo guardado por último; Equipe em ordem alfabética.
* Link "Cadastrar a equipe" na Biblioteca vazia, para o primeiro acesso.
* Ponto de troca entre celular e computador em 1024 px.

## Implicações técnicas

* **Variáveis num lugar só:** cores das duas paletas, fontes, tamanhos de texto, espaçamentos, cantos, sombras, alturas (44 px), largura da barra lateral, largura mínima de coluna (340 px), largura máxima do cartão (540 px), durações de movimento e pontos de troca (720 e 1024 px) viram variáveis de CSS num único arquivo de tema. O tema é trocado por um atributo na raiz (`data-tema="escuro"` / `"claro"`), aplicado antes da primeira pintura para não piscar; a cor da barra do navegador (`theme-color`) acompanha o tema. Fonte Inter instalada pelo npm (pacote Fontsource) e servida pelo próprio app, sem depender do site do Google Fonts (assumido na etapa 6, ver spec/arquitetura.md).
* **Componentes feitos uma vez:** Botão (principal, secundário, perigo, texto, ícone, com estado ocupado); Botão da coleção (troca otimista, volta atrás se a API falhar); Campo de texto (rótulo, ajuda, erro, botão interno "Colar"/"Mostrar"); Escolha de facilidade (grupo de rádio); Selo de facilidade; Cartão de formato (cabeçalho, menu "Mais opções", player, estados do vídeo, destaque temporário), usado igual na Biblioteca e na Minha coleção; Lista de cartões (grade responsiva, esqueletos, estado vazio, erro); Aviso flutuante (fila única, anúncio para leitor de tela, pausa); Aviso no lugar; Janela de confirmação; Folha inferior / janela; Menu suspenso; Menu da conta; Casca do app (barra inferior no celular, barra lateral no computador, topo de tela).
* **Telas que mudam de arrumação no celular:** a casca (barra inferior x barra lateral); Biblioteca e Minha coleção (1, 2 ou 3 colunas); Equipe (folha inferior x janela, posição do botão); Menu da conta (folha x pé da barra lateral). Respeitar a área segura do aparelho (`safe-area-inset`) na barra inferior.
* **Interações além do básico:**
  * Vários players do Instagram na mesma lista (assumido na etapa 6: em vez do script oficial embed.js, o app monta direto o quadro de incorporação do Instagram, o mesmo que o script monta, para controlar quando cada um carrega e descarrega; detalhes em spec/arquitetura.md): montar o player de cada cartão quando ele chega perto da área visível (observador de interseção, com margem de cerca de uma tela); descarregar os players que ficam longe (por exemplo, a mais de duas telas), guardando a altura medida para a lista não pular; estados de carregando, sucesso e erro por tempo limite (10 s) por cartão, já que o script não avisa falha.
  * Um vídeo por vez: o player do Instagram não oferece comando de pausa; o app detecta o toque dentro de um player (o foco passa para o quadro incorporado) e recarrega o player que estava tocando antes, o que para o vídeo dele.
  * Leitura da área de transferência para o botão "Colar" (só com toque da pessoa; esconder o botão quando o navegador não oferece).
  * Guardar e restaurar a posição de rolagem da lista ao ir para Mandar formato (editar ou cancelar) e voltar; rolar até um cartão específico (cartão novo, editado ou o do link repetido) e destacá-lo.
  * Animação de saída do cartão apagado ou tirado da coleção, e gestão de foco depois disso; respeitar `prefers-reduced-motion`.
  * Não há arrastar e soltar, gráfico, câmera, leitura de código de barras nem calendário.
