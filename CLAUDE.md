# Formateca

A Formateca é uma biblioteca de formatos de anúncios: cada formato tem nome, facilidade e o link de um conteúdo do Instagram. A biblioteca mostra todos os formatos com o vídeo tocando dentro do próprio app, para servir de referência na hora de reproduzir.

Não sou programador. Fale em linguagem simples e, ao terminar uma onda ou uma correção, me diga como testar: onde entrar, o que clicar, o que deve acontecer.

## Onde está o quê

* spec/: como o app deve funcionar. É a fonte da verdade.
* plan/: fases e ondas de construção. plan/indice.md diz onde estamos.

## Regras

* Antes de construir, leia plan/indice.md. Uma onda por vez.
* Eu não instalo nem inicio nada. Se faltar alguma ferramenta, instale você, na minha pasta de usuário, sem pedir senha de administrador. Para eu testar, inicie o app e me passe o endereço.
* Ao fechar uma onda: confira você mesmo (testes, navegador), atualize o índice e siga para a próxima onda da mesma fase, sem parar para eu testar.
* Ao fechar a última onda de uma fase: me diga como testar a fase inteira e pare. Só começa a fase seguinte com minha aprovação.
* Não mexa no que já foi aprovado, a menos que eu peça.
* Mudança de escopo: primeiro spec, depois plan, depois código.
* Correção pequena fora de onda não precisa de planejamento, só me avise o que vai mudar.
* Nunca: apagar dados (inclusive apagar ou recriar o banco), trocar ferramenta ou biblioteca sem avisar, colocar chaves no código, publicar sem eu pedir.

## Regras aprendidas

Quando eu te corrigir duas vezes na mesma coisa, acrescente aqui uma linha com a regra e me avise.

* Quando eu mandar uma referência de design, o app tem que ficar com a cara dela (fundo, cores, arrumação, jeito de mostrar os vídeos), não só pegar detalhes. Decisões antigas de visual que conflitem com ela são substituídas, sem me perguntar. Só fica de fora o que o app não tem como função. Antes de entregar, compare o app com a referência lado a lado.
* Quando eu der uma ordem, execute. Não troque a execução por perguntas ou explicações.
