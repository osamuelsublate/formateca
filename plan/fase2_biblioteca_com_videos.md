# Fase 2: Biblioteca com vídeos

Objetivo: a pessoa abre a Biblioteca já com os 73 formatos da planilha e assiste o vídeo de cada um no próprio cartão, um de cada vez, só rolando a tela.
Depende de: fase 1

Esta fase resolve cedo os dois maiores riscos técnicos: a importação dos dados que a pessoa já tinha e a integração com o player do Instagram.

## Onda 2.1: Importação da planilha
Status: concluída (conferida pelo Claude em 18/12/2026; a pessoa testa no fim da fase). No banco real: 73 da planilha + "React" = 74, e o total não mudou ao reiniciar. Ajuste: se algo foi mandado há poucos segundos, as datas da planilha avançam para ela continuar no topo.
Objetivo: os 73 formatos da planilha entram na Biblioteca uma única vez, na ordem da planilha.
Depende de: 1.1, 1.2
Ler antes:
* spec/importacao.md inteiro.
* spec/arquitetura.md: 5 (Evolução do banco, tabela `instalacao`), 7 (operação 2 e o parágrafo "Importação (dentro da operação 2)", "Regra do link").
* spec/dados.md: "Implicações técnicas" (Carga inicial).
* spec/telas.md: "Fluxo de primeiro acesso" (passo 2).
* spec/visual.md: "Telas > Entrar" (Primeiro acesso: cai na Biblioteca já preenchida); "Telas > Biblioteca" (topo com a contagem).
Escopo:
  Backend: criar `app/importacao/` (formatos_iniciais.csv, regras.py, dados.py, modelos.py) e `migracoes/versoes/0003_instalacao.py`; alterar `app/acesso/regras.py` (só para chamar a importação na operação 2) e `app/main.py` (só para a importação pendente no início); `testes/`.
  Frontend: nenhum arquivo (a Biblioteca da fase 1 já mostra os formatos).
  Dados: tabela técnica `instalacao` (nova); linhas novas em Formato.
  Não tocar: regras de `app/formatos/` (só usar `link_instagram.py`), `app/pessoas/`, todo o frontend.
Tarefas:
1. `app/importacao/modelos.py` com a tabela `instalacao` (uma linha só, `importacao_inicial_em` UTC opcional) e `migracoes/versoes/0003_instalacao.py`, que cria a tabela com uma linha e a data vazia, com `downgrade`. Pessoas e formatos existentes ficam intactos.
2. `app/importacao/formatos_iniciais.csv`: as 73 linhas da tabela "Formatos que entram" de spec/importacao.md, na mesma ordem, com as colunas nome, facilidade (já convertida para `facil`, `media`, `dificil`) e link; conferir que são 73 linhas e que as duas "Entrevista" estão com links diferentes.
3. `app/importacao/regras.py` e `dados.py`: função `importar(pessoa)` que lê o CSV, passa cada link por `formatos/link_instagram.py`, pula linhas inválidas ou com código já na biblioteca, grava com a pessoa como quem mandou e `mandado_em` = agora menos (posição − 1) segundos, e marca `instalacao.importacao_inicial_em`; se a marca já existe, não faz nada.
4. Operação 2 (`app/acesso/regras.py`): depois de criar a primeira pessoa, na mesma transação, chama `importar` se `importacao_inicial_em` estiver vazio.
5. Importação pendente ao iniciar (`app/main.py`, depois das migrações): se `importacao_inicial_em` estiver vazio e já existir alguém, chama `importar` com a pessoa cadastrada há mais tempo (caso do banco criado nos testes da fase 1; assumido no plano).
6. Testes: banco novo, primeira pessoa criada, 73 formatos com "Checklist" no topo e "Página de notícias" por último; segunda execução não duplica; um link da planilha que já estava na biblioteca é pulado; banco com pessoa já existente importa uma vez ao iniciar.
7. Ligar e conferir: reiniciar o backend (cópia de segurança, mudança 0003 e importação pendente rodam sozinhas); conferir os totais; reiniciar de novo e conferir que o total não mudou; entregar o endereço.
Aceite técnico:
* `uv run pytest` passa; o backend sobe sem erro.
* Depois do primeiro início, a Biblioteca tem os 73 formatos da planilha mais os mandados nos testes da fase 1 (menos algum que tenha o mesmo link de um da planilha); depois do segundo início, o total é o mesmo.
* Pessoas e formatos das ondas anteriores continuam lá.
* Captura da Biblioteca no celular e no computador: os cartões da planilha aparecem com nome, selo e quem mandou, conferindo com spec/visual.md ("Telas > Biblioteca"). No máximo 3 rodadas de ajuste.
Entrega: a Biblioteca está preenchida com os formatos da planilha, na ordem dela.
Teste da pessoa:
1. Abra http://localhost:5190 e entre.
2. A Biblioteca mostra no topo o total de formatos: os 73 da planilha mais os que você mandou nos testes.
3. O primeiro cartão é "Checklist", com "Fácil" e o seu nome; o segundo é "Entra e sai da cena". Role para baixo: depois de "Página de notícias" (o último da planilha) vêm os formatos que você mandou nos testes da fase 1.
4. Toque em "Mandar", cole https://www.instagram.com/reels/DZXlTD5RwiE/ (o link do Checklist), dê qualquer nome, escolha a facilidade e toque em "Mandar formato": deve aparecer "Esse formato já está na biblioteca com o nome "Checklist"."

## Onda 2.2: Vídeo tocando no cartão
Status: concluída (conferida pelo Claude em 18/12/2026). MOUNTED e MEASURE chegam do quadro direto (plano B não foi necessário); o `sandbox` ficou e o vídeo toca com ele; o `allowfullscreen` saiu (o atributo `allow` já inclui fullscreen). Rolando a lista inteira, no máximo 10 quadros montados ao mesmo tempo no computador; no topo, 4. Com a barra lateral, 1280 px de tela dão 2 colunas (3 a partir de cerca de 1380 px).
Objetivo: cada cartão mostra o vídeo do Instagram, que carrega quando o cartão chega perto da tela e toca no próprio cartão.
Depende de: 1.2, 2.1
Ler antes:
* spec/arquitetura.md: "Vídeo do Instagram (ponto de atenção)" inteiro; 11 (Visual, "Interações especiais").
* spec/visual.md: "Telas > Biblioteca" (ação principal, vídeo carregando, erro do vídeo); "Componentes" (Cartão de formato; Estado do vídeo no cartão); "Decisões da mesa" R2.2, R2.5 e R2.7; "Implicações técnicas" (Vários players do Instagram na mesma lista).
* spec/telas.md: "Implicações técnicas" (carregar o vídeo de cada cartão só quando ele chega perto da área visível).
Escopo:
  Backend: nenhum.
  Frontend: criar `src/componentes/PlayerInstagram` e `src/estado/coordenadorVideo` (ouvinte de mensagens, fila de carregamento, memória de alturas); alterar `src/componentes/CartaoFormato` (trocar o bloco provisório pelo player).
  Dados: nenhum.
  Não tocar: todo o backend; `src/telas/Entrar`, `src/telas/Equipe`, `src/telas/MandarFormato`; o "um vídeo por vez" (onda 2.3).
Tarefas:
1. `src/componentes/PlayerInstagram`: quadro com o endereço `incorporacao` vindo da API mais `?cr=1&wp={largura do cartão}&rd={origem do app}`; `title="Vídeo do formato {nome}"`, sem borda, sem barra de rolagem, `allowfullscreen`, largura 100%, colado às bordas do cartão, cantos de baixo arredondados; `sandbox` com `allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation` (se o vídeo não tocar com ele, retirar e registrar em spec/arquitetura.md, seção "Vídeo do Instagram").
2. `src/estado/coordenadorVideo`: um único ouvinte de mensagens da janela que aceita só origens `https://*.instagram.com`, identifica o quadro pela origem da mensagem (`event.source`), trata `MOUNTED` como pronto e `MEASURE` como altura.
3. Estados no cartão: carregando (bloco 4:5 na superfície elevada, indicador girando, "Carregando vídeo…"); erro sem `MOUNTED` em 10 segundos ("Não deu para mostrar o vídeo. O post pode ter sido apagado ou ficado privado no Instagram.", botões "Tentar de novo", que remonta, e "Abrir no Instagram", que abre o `link` em outra aba; empilhados no celular). O resto do cartão continua funcionando.
4. Carregar perto da tela: `IntersectionObserver` com margem de uma tela monta o quadro; fila com no máximo 3 quadros carregando ao mesmo tempo.
5. Descarregar longe: outro observador desmonta o quadro quando o cartão fica a mais de duas telas, guardando a altura medida por formato; ao voltar, remonta sem a lista pular.
6. Encaixar o player em `src/componentes/CartaoFormato` no lugar do bloco provisório (o "Abrir no Instagram" provisório sai; fica só no estado de erro).
7. Conferir no navegador que `MOUNTED` e `MEASURE` chegam, com links /p/ e /reel/; se não chegarem, aplicar o plano B de spec/arquitetura.md (embed.js dentro de cada cartão, mantendo carregar perto e descarregar longe, com pronto pelo tempo limite), registrar em spec/arquitetura.md e avisar a pessoa.
Aceite técnico:
* O app carrega sem erro no console; nenhum aviso de mensagem recusada vinda do Instagram.
* Rolando a Biblioteca inteira, os players montam perto da tela, nunca mais de 3 carregando ao mesmo tempo, e são desmontados longe; a lista não pula ao voltar.
* Um vídeo /p/ e um /reel/ tocam dentro do cartão.
* Formatos e pessoas das ondas anteriores continuam lá.
* Capturas no celular (390 px e 360 px) e no computador (1280 px, 3 colunas): player colado às bordas, bloco 4:5 de carregando e o estado de erro conferem com spec/visual.md ("Cartão de formato", "Estado do vídeo no cartão"). No máximo 3 rodadas de ajuste.
Entrega: os vídeos dos formatos tocam dentro dos cartões da Biblioteca.
Teste da pessoa:
1. Abra http://localhost:5190 e entre (precisa de internet para os vídeos).
2. Role a Biblioteca devagar: cada cartão mostra "Carregando vídeo…" e logo depois o player do Instagram.
3. Toque no play de um vídeo: ele toca dentro do cartão, sem abrir outra tela.
4. Role até o fim e volte ao topo: a lista não dá saltos e os vídeos voltam a aparecer.
5. Desligue o Wi-Fi do computador e role até um cartão que ainda não tinha carregado: depois de uns 10 segundos deve aparecer "Não deu para mostrar o vídeo. O post pode ter sido apagado ou ficado privado no Instagram." com "Tentar de novo" e "Abrir no Instagram". Ligue o Wi-Fi e toque em "Tentar de novo": o vídeo aparece.

## Onda 2.3: Um vídeo por vez
Status: concluída (conferida pelo Claude em 18/12/2026 no navegador do app, computador e celular): dar play num segundo vídeo recarrega o primeiro, que volta ao começo. Fase 2 aprovada pela pessoa em 18/12/2026.
Objetivo: dar play num vídeo para o que estava tocando em outro cartão.
Depende de: 2.2
Ler antes:
* spec/arquitetura.md: "Vídeo do Instagram (ponto de atenção)", item "Um vídeo por vez"; "Assumido (nesta etapa)" (detecção pelo foco).
* spec/visual.md: "Princípios deste app" (2); "Decisões da mesa" R2.5; "Assumido" (ao dar play num cartão, o vídeo que tocava em outro para e volta ao começo); "Implicações técnicas" (Um vídeo por vez).
Escopo:
  Backend: nenhum.
  Frontend: `src/estado/coordenadorVideo` e `src/componentes/PlayerInstagram`.
  Dados: nenhum.
  Não tocar: todo o backend; telas; `src/componentes/CartaoFormato` (fora a ligação com o player).
Tarefas:
1. `src/estado/coordenadorVideo`: registro dos players montados (formato, quadro e função de recarregar) e de qual está ativo.
2. Detecção do toque num player: quando a página perde o foco, conferir qual quadro ficou com o foco (`document.activeElement`); enquanto o foco estiver fora da página, conferir a cada meio segundo, para pegar a troca direta de um player para outro; quando o foco passa a outro player, recarregar o anterior (o vídeo dele para e volta ao começo).
3. Reforço: o player ativo que sai inteiro da área visível é recarregado.
4. Recarregar preservando a altura medida, para a lista não pular.
5. Conferir no Chrome no computador e no modo celular; registrar em spec/arquitetura.md, se for o caso, o navegador em que a troca de foco não é percebida.
Aceite técnico:
* Sem erro no console; dois vídeos nunca tocam juntos no Chrome do computador.
* Um vídeo que sai da tela para de tocar.
* A lista não pula quando um player é recarregado.
* Formatos e pessoas das ondas anteriores continuam lá.
* Captura no celular e no computador com um vídeo tocando: cartão igual ao da onda 2.2, conferindo com spec/visual.md. No máximo 3 rodadas de ajuste.
Entrega: só um vídeo toca de cada vez na Biblioteca.
Teste da pessoa:
1. Abra http://localhost:5190 e entre.
2. No computador (3 colunas), dê play num vídeo e, com ele tocando, dê play no vídeo do cartão ao lado: o primeiro para e volta ao começo.
3. Dê play num vídeo e role a lista até ele sumir da tela: o som para.
4. Faça o mesmo no modo celular (F12 e Ctrl+Shift+M): dar play num vídeo e rolar até o próximo e dar play nele; o anterior não continua tocando.
