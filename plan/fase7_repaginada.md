# Fase 7: Repaginada do visual

Objetivo: a Formateca ganha o visual da referência "FOR-024 v1.1" (fonte Plus Jakarta Sans, tinta quase preta, verde-limão de destaque, pílulas de contorno, cartão com moldura), traduzido para o tema claro, sem mudar nenhuma função, tela, texto ou navegação.
Depende de: fases 1 a 6. Especificação: spec/visual.md, "Revisão 5" (no topo) e "Estilo > Revisão 5: a repaginada".

## Onda 7.1: Tema, fonte e componentes no visual novo
Status: concluída (conferida pelo Claude em 18/12/2026): tsc e build sem erro; todas as telas conferidas na cópia de teste em 340, 390, 768 e 1366 px, sem nada transbordando; corrigidos de passagem o ícone de confirmado da facilidade, que sumia em telas de até 399 px, e a rolagem até o cartão destacado, que parava embaixo do topo; 5190 religado com a versão nova. Aguardando o teste da pessoa.
Ler antes: spec/visual.md (Revisão 5; Componentes; Acessibilidade); spec/arquitetura.md (10 e 11).
Escopo:
  Backend: nenhum.
  Frontend: `src/tema/variaveis.css` (paleta, fonte, cantos, sombras, medidas novas), `src/tema/base.css`, `src/main.tsx` (fonte), `index.html` (cor da barra do navegador), `package.json` (troca do pacote da fonte), CSS dos componentes e das telas em `src/componentes/` e `src/telas/`, e `src/componentes/CartaoFormato` e `src/componentes/ListaCartoes` (moldura em volta do vídeo).
  Não tocar: `backend/`, `src/api/`, regras e textos das telas, rotas.
Tarefas:
1. Trocar a fonte Inter pela Plus Jakarta Sans (pacote Fontsource variável), servida pelo próprio app.
2. Paleta, cantos, sombras e tipografia da revisão 5 em `variaveis.css`; nenhum valor solto nos componentes (inclusive a fonte de código da tela Conectar IA vira variável).
3. Botões (principal de tinta, secundário de contorno firme), botão da coleção ("Na coleção" verde-limão), escolha de facilidade, campos, selo.
4. Cartão com moldura e vídeo de cantos próprios; esqueleto do cartão igual; halo do destaque.
5. Topo e barra inferior translúcidos; barra lateral com o ponto do item ativo; nome "Formateca" com o ponto.
6. Aviso flutuante escuro com verde-limão; janelas, folhas e menus com os cantos e a sombra novos.
7. Conferir tipos, build e todas as telas (Entrar, Biblioteca, Mandar e Editar formato, Minha coleção, Equipe e Cadastrar pessoa, Conectar IA, menu da conta, menu Mais opções, janelas de confirmação, avisos) em 340, 390, 768 e 1366 px, na cópia de teste, sem nada transbordando e sem erro no console; religar o 5190 e conferir que carrega a versão nova.
Aceite técnico:
* `tsc` e o build passam sem erro.
* Nenhuma cor, fonte ou medida solta fora de `variaveis.css`.
* Cada par de cor novo confere com a tabela de contraste da revisão 5.
* Foco visível, alvos de 44 px e nomes acessíveis continuam como antes.
* Os dados do app continuam lá (nada do backend foi mexido).
Entrega: o app inteiro com o visual novo, no endereço de sempre.
Teste da pessoa:
1. Abra http://localhost:5190 (no computador e no celular, ou com a janela estreita).
2. Confira o visual novo: fonte nova, nome "Formateca" com o ponto verde, botões pretos em pílula, cartões com moldura e o vídeo com cantos arredondados.
3. Toque em "Guardar" num cartão: o botão fica verde-limão com "Na coleção" e aparece o aviso escuro embaixo. Toque de novo para tirar.
4. Abra "Mandar formato": a janela abre por cima, com os campos novos; escolha uma facilidade (fica verde-limão) e toque em "Cancelar".
5. Passe por Minha coleção, Equipe, Conectar IA e o menu das iniciais (celular): tudo funciona como antes, só com o visual novo.

## Onda 7.2: A cara da referência (escuro e barra de cima)
Status: concluída (conferida pelo Claude em 18/12/2026): tsc e build sem erro; na cópia de teste, Biblioteca, Mandar formato, confirmações, menu Mais opções, menu das iniciais (computador e celular), Equipe, Conectar IA e Entrar no escuro, sem nada transbordando em 340, 390, 768, 1024 e 1366 px; 5190 religado com a versão nova. Aguardando o teste da pessoa.
Pedido da pessoa ao ver a onda 7.1: "quero mudar o front pelo da referência". Especificação: spec/visual.md, "Revisão 6".
Escopo:
  Backend: nenhum.
  Frontend: `src/tema/` (paleta escura da referência, fundo com brilho), `index.html` (cor da barra do navegador), `src/componentes/Casca`, nova `src/componentes/BarraTopo` no lugar de `src/componentes/BarraLateral` (removida), `src/componentes/MenuConta` (menu suspenso no computador), CSS dos componentes e das telas.
  Não tocar: `backend/`, `src/api/`, textos, rotas, regras das telas.
Tarefas:
1. Paleta escura da revisão 6 em `variaveis.css`; fundo quase preto com o brilho no meio.
2. Barra de cima no computador (marca, Biblioteca / Minha coleção / Equipe, "+ Mandar formato", iniciais com Conectar IA e Sair); tirar a barra lateral.
3. Cartão de vidro, botões (verde-limão e contorno branco), "Guardar" / "Na coleção" da referência, campos, janelas, folhas, menus e aviso no escuro.
4. Celular: topo e barra inferior de vidro escuro, "Mandar" verde-limão.
5. tsc, build; conferir todas as telas em 340, 390, 768 e 1366 px; religar e conferir o 5190.
Aceite técnico: tsc e build sem erro; nada transbordando; contraste da tabela da revisão 6; foco visível, alvos de 44 px e nomes acessíveis como antes.
Teste da pessoa:
1. Abra http://localhost:5190 no computador: fundo preto, barra de cima com Biblioteca, Minha coleção e Equipe no centro e "+ Mandar formato" à direita.
2. Toque em "Guardar" num cartão (verde-limão): vira "Na coleção" com contorno verde. Toque de novo para tirar.
3. Abra "+ Mandar formato" e "Cancelar"; toque nas suas iniciais: aparecem Conectar IA e Sair.
4. No celular: fundo preto, barra de baixo com o "Mandar" verde no meio.

## Onda 7.3: O anel de vídeos da referência
Status: concluída (conferida pelo Claude em 18/12/2026): tsc e build sem erro; na cópia de teste, o anel gira por arrasto com inércia, setas, botões e toque num painel do lado; vídeos do Instagram recortados nos painéis; Guardar, Minha coleção em anel, tirar com Desfazer, editar com giro e brilho, janela de Mandar por cima, em 340, 390, 768, 1024 e 1366 px, sem nada transbordando; 5190 religado com a versão nova. Não deu para conferir o play pela automação (ela não clica dentro de um player girado em 3D); conferido que o vídeo recebe o foco e os outros escurecem. Aguardando o teste da pessoa.
Pedido da pessoa: "te deu uma referência com os elementos prontos, é só aplicar e modelar para os nossos dados". Especificação: spec/visual.md, "Revisão 7".
Escopo:
  Backend: nenhum.
  Frontend: novo `src/componentes/AnelFormatos` (anel 3D, painéis com o player do Instagram recortado, ficha embaixo, giro por arrasto, rodinha, setas e botões); `src/telas/Biblioteca` e `src/telas/MinhaColecao` passam a usar o anel; `src/estado/destaque.ts` (girar até o formato em vez de rolar); `src/tema/variaveis.css` (geometria do anel); remover `ListaCartoes` e `CartaoFormato`, que deixam de ser usados.
  Não tocar: `backend/`, `src/api/`, textos, rotas, regras.
Tarefas:
1. Anel com a geometria da referência (raio 904, passo 15°, perspectiva 2055, painel 212 × 377), escalado para caber na tela (no celular, painel maior).
2. Painel da frente com o player do Instagram recortado no vídeo; vizinhos com o player (capa); longe, nome em vidro.
3. Giro: arrastar com inércia, rodinha, setas, botões Anterior/Próximo, tocar num painel do lado; balanço parado e olho que acompanha o mouse (sem eles com "reduzir movimento").
4. Em cima: facilidade, quem mandou, nome, três pontinhos. Embaixo: "01 de 73", Guardar / Na coleção, Ver no Instagram.
5. Um vídeo por vez: o painel que sai da frente recarrega se estava tocando; os outros escurecem enquanto um toca.
6. Destaque depois de mandar/editar: gira até o formato e brilha 3 s. Apagar e tirar da coleção com o seguinte vindo para a frente.
7. tsc, build, conferência em 340, 390, 768, 1024 e 1366 px; religar e conferir o 5190.
Teste da pessoa:
1. Abra http://localhost:5190 e recarregue (F5): a Biblioteca é o anel de vídeos.
2. Arraste para os lados (ou use as setas): o anel gira e encaixa no formato mais perto; toque num painel do lado: ele vem para a frente.
3. Toque no play do vídeo da frente: ele toca ali e os outros escurecem.
4. Toque em "Guardar" embaixo: vira "Na coleção". Abra Minha coleção: o anel mostra só os guardados.
5. No celular: o anel grande, girando com o dedo.

## Onda 7.4: Ajustes para ficar igual à referência
Status: concluída (conferida pelo Claude em 18/12/2026): comparado com a referência lado a lado em 1366 e 390 px; filtro por facilidade com o ponto e o giro de troca; nome, facilidade e três pontinhos embaixo do painel da frente; topo enxuto no celular; corrigidos o nome aparecendo por cima da capa e a fila de filtros cortando "Todos" em 340 px; tsc e build sem erro; 5190 religado com a versão nova. Aguardando o teste da pessoa.
Pedido repassado em 18/12/2026: "deixe o app igual à referência". Especificação: spec/visual.md, "Revisão 8".
Escopo: frontend só (`src/componentes/AnelFormatos`, `src/componentes/TopoTela`, `src/tema/variaveis.css`).
Tarefas:
1. Fila de filtro por facilidade (Todos / Fácil / Média / Difícil, com a contagem e o ponto verde-limão), trocando o anel com o giro de saída e entrada.
2. Nome, facilidade, quem mandou e três pontinhos embaixo do painel da frente, com "01 de 73", Guardar e Ver no Instagram.
3. Topo enxuto no celular nas telas do anel ("Formateca" e iniciais).
4. Comparar com a referência lado a lado em 1366 e 390 px; tsc e build; religar e conferir o 5190.

## Onda 7.5: O nome do formato vira categoria, roda toda carregada e reflexo com a capa
Status: concluída (conferida pelo Claude em 18/12/2026): 95 testes; na cópia de teste, a fila de categorias juntou grafias diferentes ("Talking head 4") e filtrou o anel; todos os painéis da roda carregaram a capa; o reflexo mostra a capa; 1366 e 390 px; 5190 religado com a versão nova. Aguardando o teste da pessoa.
Depois, a pessoa desistiu da fila de categorias: o filtro de cima voltou a ser por facilidade (os nomes repetidos continuam permitidos). Também ganharam respiro o título embaixo do painel da frente e o degradê do reflexo, que agora passa por trás do nome e some aos poucos.
Pedidos seguintes da pessoa, na mesma onda: "todos os formatos que estão na roda precisam estar carregados" e "colocar no reflexo o reflexo da capa do formato" (spec/visual.md, revisão 9).
Pedido da pessoa em 18/12/2026: "o nome do formato vai virar uma categoria filtrável, exatamente como está na referência, então o nome do formato não pode ser unique". Especificação: spec/visual.md, "Revisão 9"; spec/dados.md (nome pode repetir).
Escopo: frontend (`src/componentes/AnelFormatos`) e um teste no backend. O banco já não trava nome repetido (só o link é único), então não há mudança no banco.
Tarefas:
1. Teste no backend: dois formatos com o mesmo nome e links diferentes são aceitos.
2. Fila de categorias (Todos + cada nome com a contagem), no lugar do filtro por facilidade, com o ponto verde-limão e o giro de troca; rola para o lado.
3. tsc, build, conferência no navegador em 1366 e 390 px; religar e conferir o 5190.
