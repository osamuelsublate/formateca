# Fase 4: Corrigir e apagar

Objetivo: a pessoa apaga um formato com confirmação, edita nome, facilidade e link, e manda formatos com o link conferido na hora, botão "Colar" e volta ao mesmo ponto da lista.
Depende de: fases 1, 2 e 3

## Onda 4.1: Apagar formato
Status: concluída (conferida pelo Claude em 18/12/2026).
Objetivo: pelos três pontinhos do cartão, a pessoa apaga um formato depois de confirmar, e ele sai da biblioteca e da coleção de todo mundo.
Depende de: 3.1, 3.2
Ler antes:
* spec/telas.md: "2. Biblioteca" e "4. Minha coleção" (apagar com confirmação), "Regras de negócio" (linha "Apagar formato sem confirmar" e a frase "Quando um formato é apagado, ele sai também da coleção de todo mundo").
* spec/visual.md: "Telas > Biblioteca" (ações secundárias; Confirmação antes de apagar); "Telas > Minha coleção" (Confirmação antes de apagar); "Componentes" (Botões: perigo e de ícone; Menu "Mais opções"; Janela de confirmação; Avisos de sucesso e erro); "Acessibilidade" (foco depois de apagar; nome acessível dos três pontinhos); "Decisões da mesa" R2.4.
* spec/arquitetura.md: 4 (Exclusão), 7 (operação 13); "Lacunas resolvidas" (apagar formato que outra pessoa já apagou).
Escopo:
  Backend: `app/formatos/` (apagar); `testes/`.
  Frontend: `src/api/formatos.ts`, `src/componentes/MenuMaisOpcoes` (novo), `src/componentes/JanelaConfirmacao` (novo), `src/componentes/Botao` (variantes perigo e de ícone), `src/componentes/CartaoFormato`, `src/componentes/ListaCartoes`, `src/telas/Biblioteca`, `src/telas/MinhaColecao`.
  Dados: nenhuma entidade nova (usa a cascata de `item_colecao` da onda 3.1).
  Não tocar: `app/colecao/`, `app/acesso/`, `app/pessoas/`, `app/importacao/`; `src/componentes/PlayerInstagram`; telas Entrar, Equipe e Mandar formato.
Tarefas:
1. Operação 13, `DELETE /api/formatos/{id}` (`app/formatos/`): apaga o formato e os itens de coleção ligados a ele na mesma transação (regra "Quando um formato é apagado, ele sai também da coleção de todo mundo"); 204 também quando já não existe; testes com o formato na coleção de duas pessoas e com formato já apagado.
2. `src/componentes/MenuMaisOpcoes` (Radix DropdownMenu): botão de ícone de 44 x 44 px no canto do cartão, com o nome acessível "Mais opções de [nome]"; itens de 48 px com ícone e texto; nesta onda só "Apagar formato" (lixeira, em vermelho) — "Editar formato" entra na onda 4.3; fecha com Esc ou tocando fora, e o foco volta aos três pontinhos.
3. `src/componentes/JanelaConfirmacao` (Radix Dialog) e a variante perigo de `src/componentes/Botao`: superfície elevada, cantos de 20 px, até 400 px, fundo escurecido; botões empilhados no celular (perigo em cima) e lado a lado no computador ("Cancelar" à esquerda); foco começa em "Cancelar"; Esc e tocar fora fecham sem fazer nada. Cumpre a regra "Apagar formato sem confirmar".
4. Fluxo no cartão (Biblioteca e Minha coleção): "Apagar formato" abre a janela com o título "Apagar "[nome]"?", o texto "Ele sai da biblioteca e da coleção de todo mundo. Não dá para desfazer." e os botões "Apagar formato" e "Cancelar"; ao confirmar, operação 13, o cartão some com animação de 200 ms, a contagem do topo diminui, aparece "Formato apagado" e o foco vai para o nome do cartão seguinte.
5. Ligar e conferir e entregar o endereço.
Aceite técnico:
* `uv run pytest` passa; `DELETE /api/formatos/{id}` responde 204 e limpa os itens de coleção de todas as pessoas.
* Sem erro no console em Biblioteca e Minha coleção.
* Os dados das ondas anteriores continuam lá, fora o formato apagado no teste.
* Capturas no celular e no computador com o menu aberto e com a janela de confirmação, nos dois temas: conferem com spec/visual.md ("Menu "Mais opções"", "Janela de confirmação"). No máximo 3 rodadas de ajuste.
Entrega: os formatos podem ser apagados pelos três pontinhos, com confirmação, na Biblioteca e na Minha coleção.
Teste da pessoa:
1. Abra http://localhost:5190 e entre. Mande um formato de teste e guarde-o na sua coleção; numa janela anônima, entre com a pessoa de teste e guarde o mesmo formato na coleção dela.
2. Na Biblioteca, toque nos três pontinhos do formato de teste e em "Apagar formato": aparece a janela "Apagar "[nome]"?".
3. Toque em "Cancelar": a janela fecha e o formato continua lá (o app não apaga sem confirmar).
4. Abra de novo e toque em "Apagar formato": o cartão some, aparece "Formato apagado" e o total do topo diminui um.
5. Abra a sua Coleção e, na janela anônima, recarregue a Coleção da pessoa de teste: o formato sumiu das duas.

## Onda 4.2: Mandar formato com menos atrito
Status: concluída (conferida pelo Claude em 18/12/2026). Com Mandar e Editar em janela por cima da lista (revisão 3), a posição de rolagem fica sem precisar guardar e restaurar; o "Colar" não dá para testar por automação (o navegador pede permissão da área de transferência), só o botão aparecendo.
Objetivo: o link é conferido assim que sai do campo, o botão "Colar" cola o link, o cartão novo aparece destacado, e "Cancelar" volta ao mesmo ponto da lista, pedindo confirmação se algo foi preenchido.
Depende de: 1.2, 1.3, 2.2, 3.2, 4.1
Ler antes:
* spec/telas.md: "3. Mandar formato", "Regras de negócio" (linhas "Mandar link que não seja de um conteúdo do Instagram" e "Mandar um link que já está na biblioteca"), "Implicações técnicas" (conferir um link assim que sai do campo).
* spec/visual.md: "Telas > Mandar formato" (ação principal, ações secundárias, validação); "Navegação" (Como se volta); "Componentes" (Campos e formulários: botão "Colar", teclado e Enter; Cartão de formato: destaque; Janela de confirmação); "Decisões da mesa" R2.6; "Assumido" ("Colar" só nos navegadores que permitem).
* spec/arquitetura.md: 7 (operação 10, "Regra do link"); 11 ("Interações especiais": "Colar", posição de rolagem, `?destaque={id}`).
Escopo:
  Backend: `app/formatos/` (conferir link); `testes/`.
  Frontend: `src/api/formatos.ts`, `src/telas/MandarFormato`, `src/telas/Biblioteca` e `src/telas/MinhaColecao` (destaque e rolagem), `src/componentes/Campo` (botão "Colar"), `src/componentes/CartaoFormato` (borda de destaque), `src/componentes/ListaCartoes` (rolar até um cartão), `src/estado/` (posição de rolagem); reaproveita `src/componentes/JanelaConfirmacao` da onda 4.1.
  Dados: nenhum.
  Não tocar: `app/colecao/`, `app/acesso/`, `app/pessoas/`, `app/importacao/`; `src/componentes/PlayerInstagram` (só pedir a montagem imediata do cartão novo); a edição (onda 4.3).
Tarefas:
1. Operação 10, `POST /api/formatos/conferir-link` (`app/formatos/`): recebe `{link, formato_em_edicao_id?}`, devolve `{link_normalizado, repetido: {id, nome} ou null}`; 422 `link_invalido` (regra "Mandar link que não seja de um conteúdo do Instagram"); repetido pelo código do post, ignorando o formato em edição (regra "Mandar um link que já está na biblioteca"); testes.
2. Campo Link em `src/telas/MandarFormato`: conferir ao sair do campo e logo depois de "Colar"; mostrar no lugar as mensagens de link vazio, link que não é do Instagram e link repetido, agora com o link "Ver na biblioteca", que leva a `/?destaque={id}`.
3. Botão "Colar" dentro do campo (`src/componentes/Campo`): `navigator.clipboard.readText()` só no toque; o botão some se o navegador não oferecer; a tecla Enter leva ao próximo campo e, no último, envia.
4. Destaque e rolagem até um cartão: a Biblioteca lê `?destaque={id}`, rola até o cartão e põe nele a borda de 2 px na cor principal por 3 segundos, que some em 300 ms; depois de mandar, a Biblioteca abre no topo com o cartão novo destacado e o player dele já carregando.
5. Posição de rolagem (`src/estado/`): guardar a posição da lista (Biblioteca ou Minha coleção) ao ir para Mandar formato; "Cancelar" volta para a lista de onde veio, na mesma posição, usando as alturas de player já medidas.
6. "Cancelar" com algo preenchido: `src/componentes/JanelaConfirmacao` com "Descartar o formato?", "O que você preencheu vai se perder.", "Descartar" (perigo) e "Continuar editando" (com o foco); sem nada preenchido, volta direto.
7. Ligar e conferir e entregar o endereço.
Aceite técnico:
* `uv run pytest` passa; a operação 10 responde nos três casos (válido, inválido, repetido).
* Sem erro no console em Mandar formato e Biblioteca.
* Os dados das ondas anteriores continuam lá.
* Capturas no celular com o erro de link repetido e "Ver na biblioteca", com o cartão destacado e com a janela "Descartar o formato?": conferem com spec/visual.md ("Telas > Mandar formato", "Cartão de formato"). No máximo 3 rodadas de ajuste.
Entrega: mandar formato ficou mais rápido e seguro: link conferido na hora, "Colar", cartão novo destacado e cancelar sem perder o lugar.
Teste da pessoa:
1. Abra http://localhost:5190 e entre. Role a Biblioteca até a metade.
2. Toque em "Mandar" e depois em "Cancelar": você volta exatamente para onde estava.
3. Copie o link https://www.instagram.com/reels/DZXlTD5RwiE/, volte em "Mandar" e toque em "Colar": logo aparece "Esse formato já está na biblioteca com o nome "Checklist"." com "Ver na biblioteca". Toque nele: a Biblioteca rola até o Checklist, com a borda verde por alguns segundos.
4. Em "Mandar", digite "instagram.com/qualquercoisa" no link e toque no campo Nome: aparece "Esse link não é de um post ou reel do Instagram. Copie o link pelo botão compartilhar do post."
5. Escreva um nome e toque em "Cancelar": aparece "Descartar o formato?". Toque em "Continuar editando" e depois mande um formato novo de verdade: a Biblioteca abre no topo com o cartão novo destacado e o vídeo carregando.

## Onda 4.3: Editar formato
Status: concluída (conferida pelo Claude em 18/12/2026), na Biblioteca (/formatos/{id}/editar) e na Minha coleção (/colecao/formatos/{id}/editar). Fase 4 aprovada pela pessoa em 18/12/2026.
Objetivo: pelos três pontinhos, a pessoa corrige o nome, a facilidade ou o link de um formato e volta ao mesmo ponto da lista.
Depende de: 4.1, 4.2
Ler antes:
* spec/telas.md: "3. Mandar formato" ("A mesma tela serve para editar"), "Regras de negócio" (as três linhas de Mandar formato, incluindo "também ao editar, com outro formato").
* spec/visual.md: "Telas > Mandar formato" (Ao editar; Validação, incluindo "Formato apagado por alguém enquanto era editado"; Carregando ao editar; Ações secundárias "Descartar as alterações?"); "Componentes" (Menu "Mais opções"); "Navegação" (Como se volta).
* spec/arquitetura.md: 7 (operações 9 e 12); "Lacunas resolvidas" (formato apagado enquanto era editado).
Escopo:
  Backend: `app/formatos/` (abrir e salvar edição); `testes/`.
  Frontend: `src/api/formatos.ts`, `src/telas/MandarFormato` (modo editar), `src/componentes/MenuMaisOpcoes` (item "Editar formato"), `src/componentes/CartaoFormato` e `src/componentes/PlayerInstagram` (só recarregar o vídeo quando o link mudou), `src/telas/Biblioteca` e `src/telas/MinhaColecao` (voltar com destaque), `src/rotas.tsx`.
  Dados: Formato (passa a gravar `editado_em`; sem mudança de tabela).
  Não tocar: `app/colecao/`, `app/acesso/`, `app/pessoas/`, `app/importacao/`; telas Entrar e Equipe.
Tarefas:
1. Assunto `app/formatos/`:
   1.1 Operação 9, `GET /api/formatos/{id}`: devolve o formato; 404 `formato_nao_encontrado`.
   1.2 Operação 12, `PUT /api/formatos/{id}`: 404 `formato_nao_encontrado`; regras "Mandar formato sem link, nome ou facilidade", "Mandar link que não seja de um conteúdo do Instagram" e "Mandar um link que já está na biblioteca" (409 `link_repetido`, ignorando o próprio formato); grava `editado_em`; não muda quem mandou.
   1.3 Testes das duas operações.
2. Item "Editar formato" (lápis) em `src/componentes/MenuMaisOpcoes`, antes de "Apagar formato", levando a `/formatos/{id}/editar` e guardando a lista de origem e a posição de rolagem.
3. `src/telas/MandarFormato` no modo editar: título "Editar formato"; esqueleto dos campos enquanto carrega; campos preenchidos; conferir link com `formato_em_edicao_id`; botão "Salvar alterações" / "Salvando…"; "Cancelar" pede "Descartar as alterações?" se algo mudou.
4. Formato apagado por alguém (404 ao abrir ou ao salvar): mensagem "Esse formato não está mais na biblioteca. Alguém da equipe pode ter apagado." com o botão "Ver a biblioteca".
5. Depois de salvar: volta à lista de onde veio (Biblioteca ou Minha coleção), na mesma posição, com o cartão editado destacado por 3 segundos e o aviso "Alterações salvas"; se o link mudou, o vídeo do cartão recarrega.
6. Ligar e conferir e entregar o endereço.
Aceite técnico:
* `uv run pytest` passa; operações 9 e 12 respondem, inclusive 404 e 409.
* Sem erro no console em Mandar formato (modo editar), Biblioteca e Minha coleção.
* Os dados das ondas anteriores continuam lá; quem mandou e a data de envio não mudam depois de editar.
* Capturas no celular e no computador da tela "Editar formato" e do cartão destacado depois de salvar: conferem com spec/visual.md ("Telas > Mandar formato"). No máximo 3 rodadas de ajuste.
Entrega: os formatos podem ser editados pelos três pontinhos, na Biblioteca e na Minha coleção.
Teste da pessoa:
1. Abra http://localhost:5190 e entre. Role a Biblioteca até um formato no meio da lista.
2. Toque nos três pontinhos e em "Editar formato": abre "Editar formato" com o link, o nome e a facilidade preenchidos.
3. Troque o nome e a facilidade e toque em "Salvar alterações": você volta para o mesmo ponto da lista, o cartão aparece destacado com o nome novo e o aviso "Alterações salvas".
4. Edite de novo e apague o nome: ao tocar em "Salvar alterações" aparece "Dê um nome ao formato."
5. Troque o link por https://www.instagram.com/reels/DZXlTD5RwiE/ (o do Checklist): aparece "Esse formato já está na biblioteca com o nome "Checklist"."
6. Mude alguma coisa e toque em "Cancelar": aparece "Descartar as alterações?". Toque em "Descartar": volta para a lista sem mudar nada.
