# Fase 5: Fechamento

Objetivo: a pessoa usa a Formateca inteira no celular e no computador, com mensagens claras quando algo falha, dados protegidos e senha esquecida redefinida a pedido.
Depende de: fases 1 a 4

Nesta fase a revisão é o próprio objetivo das ondas, então elas podem tocar várias pastas, sempre só para corrigir o que diverge da spec, nunca para acrescentar função.

## Onda 5.1: Revisão das telas no computador e no celular
Status: concluída (conferida pelo Claude em 18/12/2026): medidas soltas passaram para variáveis; telas conferidas em 340, 390, 768 e 1366 px, sem nada passando da borda. Tema só claro (revisão 4).
Objetivo: todas as telas conferem com spec/visual.md no celular e no computador, nos dois temas, e funcionam com teclado e leitor de tela.
Depende de: 4.3
Ler antes:
* spec/visual.md inteiro, com atenção a "Navegação", "Telas" (Biblioteca, Mandar formato, Minha coleção, Entrar, Equipe), "Componentes", "Estilo", "Escala" e "Acessibilidade".
* spec/arquitetura.md: 11 (Visual).
Escopo:
  Backend: nenhum.
  Frontend: `src/tema/`, `src/componentes/`, `src/telas/` (só ajustes de arrumação, estilo e acessibilidade).
  Dados: nenhum.
  Não tocar: todo o backend; `src/api/`; regras de tela; nenhuma função nova.
Tarefas:
1. Capturas de todas as telas e estados (Entrar nos dois modos; Biblioteca cheia, vazia, carregando e com erro; Mandar formato novo e editar, com erros; Minha coleção cheia e vazia; Equipe com a folha de cadastro; menu da conta; menu de três pontinhos; janelas de confirmação; avisos) nas larguras 340, 390, 768, 1024 e 1366 px, nos temas escuro e claro.
2. Ajustar o que diverge de spec/visual.md: arrumação, tamanhos, espaçamentos, margens (12 px abaixo de 360 px), colunas (1, 2 e 3), alturas de 44 px, cantos, sombras só no claro.
3. Procurar cores e medidas soltas em `src/componentes/` e `src/telas/` e trocar pelas variáveis de `src/tema/variaveis.css`.
4. Acessibilidade conforme spec/visual.md: foco visível em tudo; foco no título ao trocar de tela; foco volta ao botão que abriu menu, folha ou janela; nomes acessíveis ("Mais opções de [nome]", "Vídeo do formato [nome]", "Guardar na coleção" pressionado ou não); cada cartão com título; avisos anunciados sem roubar o foco; "reduzir movimento"; texto a 200% sem quebrar; alvos de no mínimo 44 x 44 px.
5. Navegação: voltar do navegador em todas as telas; tocar no item ativo da barra volta ao topo; tema guardado no aparelho e sem piscar ao abrir; `theme-color` acompanha o tema.
6. Ligar e conferir e entregar o endereço.
Aceite técnico:
* Sem erro no console em nenhuma tela; `npm run build` sem erro de TypeScript.
* Capturas finais de cada tela no celular e no computador conferem com spec/visual.md (arrumação, ação principal, cores, fontes), com no máximo 3 rodadas de ajuste por tela.
* Nenhuma cor ou medida solta fora de `variaveis.css`.
* Os dados das ondas anteriores continuam lá.
Entrega: todas as telas revisadas e consistentes no celular e no computador, nos dois temas.
Teste da pessoa:
1. Abra http://localhost:5190 e entre.
2. No modo celular (F12 e Ctrl+Shift+M), passe por Biblioteca, Mandar, Coleção, menu das iniciais e Equipe, no tema escuro e no claro: nada cortado nem sobreposto.
3. Saia do modo celular e passe pelas mesmas telas no computador, com a janela larga e depois estreita: os cartões passam de 3 para 2 colunas e depois para 1.
4. Use só a tecla Tab para chegar ao botão "Guardar" de um cartão e aperte Enter: ele guarda; o contorno verde mostra onde você está.
5. Use o botão voltar do navegador depois de abrir Equipe: volta para a tela anterior.

## Onda 5.2: Mensagens de erro claras
Status: concluída (conferida pelo Claude em 18/12/2026, desligando o backend de teste): erro inesperado vira 500 genérico sem detalhes; backend fora do ar (502/503/504) é tratado como sem conexão; sair sem conexão avisa e mantém a sessão; abrir a edição sem conexão tem mensagem própria; abrir o app sem conexão mostra a tela "Não deu para abrir a Formateca" com "Tentar de novo" (em vez de levar a Entrar).
Objetivo: toda ação que pode falhar mostra a mensagem de spec/visual.md, em linguagem simples, sem nenhum texto técnico.
Depende de: 5.1
Ler antes:
* spec/visual.md: "Textos do app" (Modelos de mensagem); as mensagens de erro de cada tela em "Telas"; "Componentes" (Avisos de sucesso e erro; Aviso no lugar; Estado do vídeo no cartão).
* spec/arquitetura.md: 3 (sessão vencida), 7 (formato de erro e códigos de cada operação).
* spec/telas.md: "Regras de negócio".
Escopo:
  Backend: `app/erros.py`, `app/main.py` (só tratadores de erro); `testes/`.
  Frontend: `src/api/cliente.ts`, `src/estado/sessao`, `src/telas/` e `src/componentes/` (só exibição de erros).
  Dados: nenhum.
  Não tocar: regras de negócio de `app/*/regras.py` (fora corrigir um código de erro errado); nenhuma função nova.
Tarefas:
1. Inventário: listar cada ação que pode falhar (entrar, primeiro acesso, abrir o app, listar biblioteca, listar coleção, listar equipe, mandar, conferir link, abrir edição, salvar edição, apagar, guardar, tirar, desfazer, cadastrar pessoa, sair, vídeo) com o código da API e a mensagem de spec/visual.md que deve aparecer.
2. Backend: toda resposta de erro no formato único `{codigo, mensagem, detalhes}`, inclusive validação (`campo_invalido` com o campo), rota inexistente e erro inesperado (500 genérico, sem detalhes internos nem senha nos registros).
3. Frontend: `src/api/cliente.ts` traduz cada `codigo` para o texto de spec/visual.md; falta de conexão vira a mensagem "Não deu para… Confira a internet e tente de novo." de cada tela; nunca mostrar texto técnico nem mensagem em inglês.
4. Sessão vencida em qualquer chamada (401): leva a Entrar com "Sua sessão terminou. Entre de novo." e, depois de entrar, de volta à Biblioteca.
5. Erros de formulário anunciados ao enviar, com o campo marcado como inválido e o foco no primeiro erro; erros rápidos (guardar na coleção) no aviso flutuante; erros de lista, formulário e vídeo no lugar.
6. Ligar e conferir e entregar o endereço.
Aceite técnico:
* `uv run pytest` passa, com testes do formato único de erro.
* Para cada item do inventário, a mensagem certa aparece no navegador (simulando falta de conexão pelas ferramentas do navegador quando preciso), sem erro não tratado no console.
* Os dados das ondas anteriores continuam lá.
* Capturas das mensagens no celular conferem com spec/visual.md ("Aviso no lugar", "Avisos de sucesso e erro"). No máximo 3 rodadas de ajuste.
Entrega: o app explica em linguagem simples o que deu errado e como resolver, em toda ação.
Teste da pessoa:
1. Abra http://localhost:5190 e entre.
2. Aperte F12, vá na aba "Rede" (ou "Network") e escolha "Offline" na lista de velocidade. Recarregue a Biblioteca: deve aparecer "Não deu para carregar a biblioteca. Confira a internet e tente de novo." com "Tentar de novo".
3. Ainda offline, toque em "Guardar" num cartão: o botão volta ao que era e aparece "Não deu para guardar na coleção. Tente de novo."
4. Ainda offline, tente mandar um formato: aparece "Não deu para salvar agora. Confira a internet e toque em Mandar formato de novo." e os campos continuam preenchidos.
5. Volte para "Sem limitação" (ou "No throttling") e toque em "Tentar de novo": tudo volta a funcionar.

## Onda 5.3: Segurança, cópia de segurança e limpeza
Status: concluída (conferida pelo Claude em 18/12/2026): 82 testes; comando de senha esquecida em app/ferramentas/redefinir_senha.py; build sem erro. Fase 5 aprovada pela pessoa em 18/12/2026.
Objetivo: conferir que só quem entrou usa o app, que cada coleção é só da sua dona, que os segredos estão fora do código, que a cópia de segurança funciona, e deixar o código limpo.
Depende de: 5.2
Ler antes:
* spec/arquitetura.md: 3 (Autenticação e autorização, Isolamento), 4 (Proteção de dados, Cópia de segurança), 9 (Segredos), 6 (`ferramentas/`), "Lacunas resolvidas" (esquecer a senha).
* spec/dados.md: "Dados sensíveis", "Implicações técnicas".
* spec/telas.md: "Regras de negócio" (linhas "Ver a coleção de outra pessoa" e "Usar qualquer tela, exceto Entrar, sem estar autenticado"); "Funções > Adiadas".
Escopo:
  Backend: criar `app/ferramentas/`; corrigir onde a conferência apontar; `testes/`.
  Frontend: remover código morto; corrigir onde a conferência apontar.
  Dados: nenhum (nada é apagado nem recriado).
  Não tocar: regras de negócio que já passam na conferência; nenhuma função nova além do comando de manutenção.
Tarefas:
1. Autenticação e isolamento: o teste de 401 cobre todas as rotas (regra "Usar qualquer tela, exceto Entrar, sem estar autenticado"); testes com duas pessoas em todas as operações de coleção e no `na_minha_colecao` (regra "Ver a coleção de outra pessoa"); nenhum endereço recebe identificador de pessoa vindo do navegador.
2. Validação de entrada: testes de borda para tamanhos máximos (nome do formato 150, nome da pessoa 80, email 254, senha 8 a 128), facilidade fora da lista, email inválido, link fora da regra; nenhuma resposta traz `senha_hash`.
3. Segredos e cabeçalhos: `backend/.env` fora do código e no `.gitignore`; `.env.example` sem a chave real; busca por chaves ou senhas escritas no código; backend recusa iniciar sem chave ou com chave curta; cookie HttpOnly, SameSite=Strict, Path=/api; cabeçalhos `nosniff` e `no-store`; API sem CORS liberado e só com JSON.
4. Comando de manutenção `app/ferramentas/` para redefinir a senha de uma pessoa pelo email (rodado pelo Claude com `uv run`, a pedido da pessoa; grava só o hash; nunca mostra a senha em registro).
5. Cópia de segurança: conferir que cada início cria uma cópia consistente em `backend/dados/copias/` e que ficam só as 30 mais recentes.
6. Limpeza: remover código morto, importações e componentes sem uso, mensagens de depuração e restos provisórios; conferir que nenhuma função adiada entrou (busca, filtros, categorias, baixar vídeo, remover pessoas, trocar senha pelo app, avisos); `uv run pytest` e `npm run build` sem erro.
7. Ligar e conferir e entregar o endereço.
Aceite técnico:
* `uv run pytest` e `npm run build` passam sem erro.
* Todas as rotas, exceto as três públicas, respondem 401 sem sessão; a coleção é isolada nos testes com duas pessoas.
* Nenhum segredo no código; o backend não inicia sem chave.
* Uma cópia nova aparece a cada início e há no máximo 30.
* Todas as pessoas, formatos e coleções das ondas anteriores continuam lá.
* Captura final da Biblioteca no celular e no computador confere com spec/visual.md.
Entrega: a Formateca completa, conferida e limpa, rodando no computador da pessoa.
Teste da pessoa:
1. Abra http://localhost:5190 e toque em "Sair" no menu das iniciais.
2. Sem entrar, digite no navegador http://localhost:5190/colecao: o app leva para a tela "Entrar".
3. Peça ao Claude para redefinir a senha da pessoa de teste. Numa janela anônima, tente entrar com a senha antiga: deve aparecer "Email ou senha não conferem. Confira e tente de novo." Entre com a senha nova: funciona.
4. Com a pessoa de teste, abra a Coleção: aparecem só os formatos que ela guardou, nunca os seus.
5. Entre com você mesma: a biblioteca, a sua coleção e a equipe estão como você deixou.
