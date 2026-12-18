# Fase 3: Minha coleção

Objetivo: a pessoa guarda formatos na própria coleção, vê só os seus na tela Minha coleção e tira de lá, com "Desfazer".
Depende de: fases 1 e 2

## Onda 3.1: Guardar na coleção
Status: concluída (conferida pelo Claude em 18/12/2026). A operação 14 (GET /api/colecao) foi feita junto, no mesmo assunto. Ajuste no player (fora do escopo previsto, encontrado na conferência): quando o cartão muda de largura (girar o celular, mudar o tamanho da janela), o quadro do Instagram recarrega com a largura nova, porque ele não se ajusta sozinho.
Objetivo: o botão "Guardar" no cartão põe o formato na coleção da pessoa e "Na coleção" tira, sem afetar a coleção de ninguém mais.
Depende de: 1.2, 1.3, 2.2
Ler antes:
* spec/telas.md: "2. Biblioteca" (se o formato já está na coleção; pôr ou tirar), "Regras de negócio" (linha "Ver a coleção de outra pessoa" e a frase "Quando um formato é apagado, ele sai também da coleção de todo mundo"), "Implicações técnicas" (coleção).
* spec/usuarios.md: "Regras de visibilidade".
* spec/dados.md: "Item da coleção", "Relacionamentos", "Implicações técnicas" (dono dos dados).
* spec/visual.md: "Telas > Biblioteca" (ações secundárias, "Guardar"); "Componentes" (Botão da coleção; Cartão de formato, linha 2; Avisos de sucesso e erro).
* spec/arquitetura.md: 3 (Isolamento), 4 (Exclusão), 5 (tabela `item_colecao` e índice), 7 (formato devolvido com `na_minha_colecao`, operações 8, 15 e 16).
Escopo:
  Backend: criar `app/colecao/` e `migracoes/versoes/0004_item_colecao.py`; alterar `app/formatos/` só para acrescentar `na_minha_colecao` na listagem; `app/main.py` só para registrar as rotas; `testes/`.
  Frontend: `src/api/colecao.ts`, `src/api/formatos.ts` (tipo), `src/componentes/BotaoColecao`, `src/componentes/CartaoFormato` (linha 2).
  Dados: Item da coleção (tabela `item_colecao`).
  Não tocar: `app/acesso/`, `app/pessoas/`, `app/importacao/`; `src/componentes/PlayerInstagram`, `src/estado/coordenadorVideo`; telas Entrar, Equipe e Mandar formato.
Tarefas:
1. Dados: `app/colecao/modelos.py` com a tabela `item_colecao` (pessoa_id, formato_id com `ON DELETE CASCADE`, guardado_em UTC, chave única pelo par pessoa e formato) e `migracoes/versoes/0004_item_colecao.py` com o índice `(pessoa_id, guardado_em)` e `downgrade`. A cascata cumpre a regra "Quando um formato é apagado, ele sai também da coleção de todo mundo".
2. Assunto `app/colecao/` (rotas.py, regras.py, dados.py, esquemas.py), com toda função de `dados.py` recebendo a pessoa como parâmetro obrigatório e nenhuma função que leia itens sem ela (regra "Ver a coleção de outra pessoa"):
   2.1 Operação 15, `PUT /api/colecao/{formato_id}`: grava na coleção de `pessoa_atual`; 404 `formato_nao_encontrado` se o formato não existe; repetir não duplica; 204.
   2.2 Operação 16, `DELETE /api/colecao/{formato_id}`: tira só da coleção de `pessoa_atual`; 204 também se não estava.
3. Operação 8 ampliada (`app/formatos/`): cada formato da lista passa a trazer `na_minha_colecao` de quem pede, consultando pela pessoa do comprovante.
4. Testes: duas pessoas; o que uma guarda não aparece como guardado para a outra; tirar de uma não tira da outra; formato inexistente dá 404; repetir não duplica; 401 sem sessão nas rotas novas.
5. `src/api/colecao.ts` e `src/componentes/BotaoColecao`: pílula com marcador, área de toque de 44 px; fora da coleção contorno e "Guardar"; na coleção fundo superfície elevada (escuro) ou fundo do selo (claro), marcador preenchido na cor principal e "Na coleção"; para leitor de tela "Guardar na coleção" marcado como pressionado ou não; troca na hora, volta atrás se a API falhar com o aviso "Não deu para guardar na coleção. Tente de novo."; avisos "Guardado na coleção" e "Tirado da coleção".
6. Encaixar o botão na linha 2 de `src/componentes/CartaoFormato`, encostado à direita, descendo para uma linha própria quando não couber.
7. Ligar e conferir: reiniciar (cópia de segurança e mudança 0004 sozinhas) e entregar o endereço.
Aceite técnico:
* `uv run pytest` passa, inclusive os testes de isolamento com duas pessoas.
* `PUT` e `DELETE /api/colecao/{formato_id}` respondem 204; `GET /api/formatos` traz `na_minha_colecao` certo para cada pessoa.
* Formatos, pessoas e a importação das ondas anteriores continuam lá.
* Sem erro no console.
* Capturas no celular e no computador, nos dois temas, com cartões em "Guardar" e em "Na coleção": botão, marcador e cores conferem com spec/visual.md ("Botão da coleção"). No máximo 3 rodadas de ajuste.
Entrega: cada cartão da Biblioteca tem o botão "Guardar" / "Na coleção", e cada pessoa tem a sua própria coleção.
Teste da pessoa:
1. Abra http://localhost:5190 e entre.
2. Num cartão, toque em "Guardar": o botão vira "Na coleção" com o marcador preenchido e aparece o aviso "Guardado na coleção".
3. Recarregue a página (F5): o cartão continua "Na coleção".
4. Toque em "Na coleção": volta para "Guardar" e aparece "Tirado da coleção". Guarde de novo.
5. Numa janela anônima, entre com a pessoa de teste da fase 1: o mesmo cartão aparece com "Guardar", porque a coleção de uma pessoa não aparece para a outra.

## Onda 3.2: Ver a minha coleção
Status: concluída (conferida pelo Claude em 18/12/2026): ordem do guardado por último, tirar com saída animada e foco no próximo, "Desfazer" devolvendo o cartão ao mesmo lugar, coleção vazia para a segunda pessoa. Fase 3 aprovada pela pessoa em 18/12/2026.
Objetivo: a tela Minha coleção mostra só os formatos que a pessoa guardou, com o vídeo no cartão, e permite tirar da coleção com "Desfazer".
Depende de: 1.3, 2.3, 3.1
Ler antes:
* spec/telas.md: "4. Minha coleção", "Regras de negócio" (linha "Ver a coleção de outra pessoa").
* spec/visual.md: "Telas > Minha coleção" (seção inteira); "Navegação" (barra inferior com "Coleção", barra lateral com "Minha coleção"); "Componentes" (Avisos de sucesso e erro, com "Desfazer"; Barra de navegação); "Estilo" (Movimento).
* spec/arquitetura.md: 7 (operação 14; operação 15 usada pelo "Desfazer"); "Lacunas resolvidas" ("Desfazer" depois de tirar da coleção).
Escopo:
  Backend: `app/colecao/` (listar); `testes/`.
  Frontend: `src/api/colecao.ts`, `src/telas/MinhaColecao` (nova), `src/componentes/BarraInferior` e `src/componentes/BarraLateral` (acrescentar o item), `src/componentes/ListaCartoes` (saída animada de um cartão), `src/rotas.tsx`.
  Dados: nenhuma entidade nova.
  Não tocar: `app/formatos/`, `app/acesso/`, `app/pessoas/`, `app/importacao/`; `src/componentes/PlayerInstagram` (só reaproveitar); telas Entrar, Equipe e Mandar formato.
Tarefas:
1. Operação 14, `GET /api/colecao` (`app/colecao/`): `{total, formatos: [... + guardado_em]}` do guardado por último para o primeiro, só com os itens de `pessoa_atual` (regra "Ver a coleção de outra pessoa"); testes com duas pessoas.
2. `src/telas/MinhaColecao` em `/colecao`: topo "Minha coleção" e "Só você vê esta coleção · N formatos"; os mesmos cartões grandes da Biblioteca, com o player e o "um vídeo por vez"; 2 cartões-esqueleto; tela vazia ("Sua coleção está vazia", "Na Biblioteca, toque em Guardar num formato para ter aqui os que você quer reproduzir.", botão secundário "Ver a biblioteca"); erro "Não deu para carregar a sua coleção. Confira a internet e tente de novo." com "Tentar de novo".
3. Tirar da coleção nesta tela: o cartão sai da lista com animação de 200 ms (sem deslizar com "reduzir movimento"), aviso "Tirado da coleção" com "Desfazer" por 8 segundos; "Desfazer" chama a operação 15 e o cartão volta ao mesmo lugar; foco no nome do cartão seguinte.
4. Navegação: item "Coleção" na barra inferior (terceiro item, ícone preenchido quando ativo, tocar no ativo volta ao topo) e "Minha coleção" na barra lateral, entre "Biblioteca" e "Equipe".
5. Ligar e conferir e entregar o endereço.
Aceite técnico:
* `uv run pytest` passa; `GET /api/colecao` devolve só os itens da pessoa, na ordem certa.
* Sem erro no console em Minha coleção; os vídeos tocam um por vez também aqui.
* Os dados das ondas anteriores continuam lá, inclusive o que foi guardado na onda 3.1.
* Capturas no celular (com "Coleção" ativo na barra) e no computador (2 e 3 colunas), cheia e vazia: conferem com spec/visual.md ("Telas > Minha coleção"). No máximo 3 rodadas de ajuste.
Entrega: a tela Minha coleção funciona no celular e no computador, só com os formatos de quem está entrado.
Teste da pessoa:
1. Abra http://localhost:5190 e entre. Guarde três formatos na Biblioteca.
2. Toque em "Coleção" na barra de baixo (ou "Minha coleção" na barra lateral): aparecem os três, o último guardado em primeiro, com "Só você vê esta coleção · 3 formatos".
3. Dê play num vídeo: ele toca no cartão.
4. Toque em "Na coleção" num cartão: ele some e aparece "Tirado da coleção" com "Desfazer". Toque em "Desfazer": o cartão volta.
5. Numa janela anônima, entre com a pessoa de teste e abra a Coleção dela: deve aparecer "Sua coleção está vazia", sem os formatos que você guardou.
