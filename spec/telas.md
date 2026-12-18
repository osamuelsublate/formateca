# Telas e ações da primeira versão

Todas as telas, exceto Entrar, exigem estar autenticado. Todas as pessoas da equipe têm o mesmo acesso.

## Telas

### 1. Entrar

* Objetivo: entrar na Formateca.
* Quem acessa: qualquer pessoa, sem estar autenticada.
* Mostra: campos de email e senha.
* Ações: entrar. Se ninguém foi cadastrado ainda, mostra o cadastro da primeira pessoa (nome, email e senha).

### 2. Biblioteca

* Objetivo: ver e assistir todos os formatos da equipe sem sair da tela. É a tela inicial depois de entrar.
* Quem acessa: toda a equipe.
* Mostra: todos os formatos, do mais novo para o mais antigo, cada um num cartão grande que já tem tudo: o vídeo do Instagram, que toca no próprio cartão, o nome, a facilidade, quem mandou e se o formato já está na coleção da pessoa.
* Ações, todas no próprio cartão: dar play no vídeo; pôr o formato na coleção ou tirar dela; editar; apagar (com confirmação). Na tela: mandar um formato novo.
* Pedido da pessoa: não existe tela própria de cada formato. Abrir um item em outra tela e voltar para a lista é atrito; tudo acontece no cartão, e para ver outro formato basta seguir rolando.

### 3. Mandar formato

* Objetivo: cadastrar um formato novo ou editar um existente.
* Quem acessa: toda a equipe.
* Mostra: campos de link do conteúdo no Instagram, nome e facilidade.
* Ações: salvar; cancelar. A mesma tela serve para editar um formato.

### 4. Minha coleção

* Objetivo: ver e assistir os formatos que a pessoa escolheu guardar para ela.
* Quem acessa: cada pessoa vê só a própria coleção.
* Mostra: os formatos da coleção, nos mesmos cartões grandes da biblioteca, com o vídeo tocando no próprio cartão.
* Ações, no próprio cartão: dar play; tirar da coleção; editar; apagar (com confirmação).

### 5. Equipe

* Objetivo: ver quem tem acesso e dar acesso a uma pessoa nova.
* Quem acessa: toda a equipe.
* Mostra: lista das pessoas com nome e email.
* Ações: convidar uma pessoa nova. Pedido da pessoa em 18/12/2026: ninguém cria senha para outra pessoa. "Convidar pessoa" gera um **link de convite**, que quem convidou copia e manda. O link é a autorização para criar **uma** conta: quem abre o link cria a própria conta (nome, email e senha) e já entra. Depois de uma conta criada por ele, o link não funciona mais. Cada clique em "Gerar link" cria um link novo.

### 6. Criar conta pelo convite

* Objetivo: a pessoa convidada cria a própria conta.
* Quem acessa: quem tem um link de convite que ainda não foi usado, sem precisar estar autenticado.
* Mostra: "Você foi convidada por [nome] para a Formateca" e os campos nome, email e senha.
* Ações: "Criar conta e entrar". Se o link já foi usado ou não existe: "Esse convite já foi usado ou não existe. Peça um link novo para quem te convidou." e o botão "Ir para Entrar".

Também existe a ação de sair, disponível em qualquer tela autenticada.

## Fluxo de primeiro acesso

1. Na primeira vez que a Formateca abre, ainda não existe ninguém: a tela Entrar mostra o cadastro da primeira pessoa.
2. Logo depois do cadastro, a Formateca traz os 73 formatos da planilha que a pessoa já tinha (spec/importacao.md), uma vez só, sem tela própria. A pessoa cai na Biblioteca já preenchida. A Biblioteca vazia, com o convite para mandar o primeiro formato, continua existindo para o caso de todos os formatos serem apagados.
3. Pela tela Equipe, ela gera um link de convite para cada pessoa e manda o link.
4. A pessoa convidada abre o link, cria a própria conta (nome, email e senha) e cai direto na Biblioteca. Nas outras vezes, entra pela tela Entrar.

## Fluxo de uso diário

Um tipo de pessoa só (pessoa da equipe):

* Achou um conteúdo bom no Instagram: copia o link, abre a Formateca, manda o formato com nome e facilidade.
* Vai gravar: abre a Biblioteca ou a Minha coleção, vai rolando e dando play nos cartões, sem sair da tela, até achar o formato que vai reproduzir.
* Guarda na coleção os formatos que quer reproduzir.
* Corrige o nome ou a facilidade de um formato, ou apaga o que não serve mais.

## Funções

### Primeira versão (lista fechada)

* Entrar e sair com email e senha.
* Cadastrar a primeira pessoa.
* Convidar pessoas da equipe por link de convite de uso único (cada pessoa cria a própria conta).
* Mandar um formato (link do Instagram, nome e facilidade).
* Ver a biblioteca com todos os formatos.
* Assistir o vídeo de um formato dentro do app.
* Editar um formato.
* Apagar um formato.
* Pôr um formato na própria coleção e tirar dele.
* Ver a própria coleção.

### Adiadas

* Busca e filtros.
* Categorias.
* Baixar o vídeo.
* Remover pessoas da equipe e trocar senha.
* Avisos de qualquer tipo.

## Regras de negócio

| O app não deixa | Tela | Ação |
|---|---|---|
| Mandar formato sem link, nome ou facilidade | Mandar formato | Salvar |
| Mandar link que não seja de um conteúdo do Instagram | Mandar formato | Salvar |
| Mandar um link que já está na biblioteca | Mandar formato | Salvar (também ao editar, com outro formato) |
| Apagar formato sem confirmar | Biblioteca e Minha coleção (no cartão) | Apagar |
| Criar conta com um email que já tem acesso | Criar conta pelo convite | Criar conta e entrar |
| Criar mais de uma conta com o mesmo link de convite | Criar conta pelo convite | Criar conta e entrar |
| Criar conta sem um link de convite válido | Criar conta pelo convite | Criar conta e entrar |
| Ver a coleção de outra pessoa | Minha coleção | Ver coleção |
| Usar qualquer tela, exceto Entrar e Criar conta pelo convite, sem estar autenticado | Todas | Todas |

Quando um formato é apagado, ele sai também da coleção de todo mundo.

## Critério de sucesso

Depois de uma semana de uso, a equipe produziu mais formatos do que antes.

## Implicações técnicas

Operações da API, em linguagem de produto:

* Saber se já existe alguém cadastrado; cadastrar a primeira pessoa (só funciona enquanto não existe ninguém — regra no backend).
* Entrar; sair; saber quem está autenticado.
* Listar pessoas; gerar link de convite; conferir um convite; criar conta pelo convite (regras no backend: email único; o convite vale para uma conta só e para de funcionar ao ser usado).
* Conferir um link assim que sai do campo em Mandar formato: se é de um post ou reel do Instagram e se já está na biblioteca (com o nome do formato que já tem esse link). Assumido na etapa 6: a tela confere o link ao sair do campo (spec/visual.md), e a regra fica no backend.
* Listar formatos (com tudo que o cartão mostra, inclusive se está na coleção de quem pede); mandar formato; editar formato; apagar formato. Regras no backend: campos obrigatórios, link precisa ser de conteúdo do Instagram, link único na biblioteca (comparar o link normalizado, sem parâmetros e com o mesmo endereço base).
* Listar a minha coleção; pôr formato na coleção; tirar formato da coleção. Regra no backend: cada pessoa só lê e altera a própria coleção.
* Apagar formato apaga junto os registros de coleção ligados a ele.
* Sem avisos e sem processamento agendado.
* Sem upload de arquivos ou fotos: o vídeo vem do Instagram pela incorporação do post a partir do link.
* A lista mostra vários vídeos incorporados na mesma tela: carregar o vídeo de cada cartão só quando ele chega perto da área visível, e tocar um por vez.
* Nenhuma tela exige atualização em tempo real; a lista é recarregada ao abrir a tela.
