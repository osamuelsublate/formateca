# Usuários

## Tipos de usuário

Um tipo só: **pessoa da equipe**.

* Contexto: a dona da Formateca e a equipe de criadores de conteúdo, que usam a biblioteca como referência de formatos de anúncios para reproduzir.
* Familiaridade com tecnologia: usuárias de redes sociais, acostumadas com Instagram no celular; não técnicas.
* O que faz no app: manda formatos (link do Instagram, nome e facilidade), vê a biblioteca, assiste os vídeos, edita e apaga qualquer formato, e cadastra outras pessoas da equipe.

## Regras de visibilidade

A biblioteca é uma só e compartilhada pela equipe inteira: todo mundo vê todos os formatos. A exceção é a coleção: cada pessoa tem a sua, com os formatos da biblioteca que escolheu guardar, e só ela vê a própria coleção.

## Quem administra

Ninguém em especial: todos estão no mesmo nível de permissão. Qualquer pessoa da equipe pode cadastrar uma nova pessoa (assumido). Remover pessoas fica fora da primeira versão (assumido).

## Forma de entrada

Email e senha. Não existe acesso sem entrar.

## Escala e dispositivo principal

* Escala: uma equipe pequena, de algumas pessoas até umas 20 (assumido).
* Dispositivo principal: celular. Parte da equipe usa no computador, então o app precisa funcionar bem nos dois.

## Implicações técnicas

* Autenticação por email e senha, com senha guardada só como hash.
* Sem autorização por papel: um papel único, e toda pessoa autenticada pode fazer todas as ações (criar, editar e apagar formatos; cadastrar pessoas).
* Sem acesso anônimo: toda rota da API, exceto a de entrar, exige estar autenticado.
* Formatos compartilhados por um grupo único (a equipe); vale registrar quem mandou cada formato. A coleção é isolada por usuário: cada pessoa só lê e altera a própria.
* A primeira pessoa precisa ser criada de algum jeito na primeira execução (ex: cadastro inicial liberado só enquanto não existe ninguém).
* Ao publicar, fora da primeira versão: escala pequena não exige nada especial; será preciso servir o app para a equipe pela internet, com HTTPS.
* Interface pensada primeiro para o celular, ajustando para telas grandes.
