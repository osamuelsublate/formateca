# O que o app guarda

## Entidades

### Pessoa (pessoa da equipe)

| Atributo | Tipo de informação | Obrigatório |
|---|---|---|
| nome | texto curto | sim |
| email | email, único na Formateca | sim |
| senha | guardada só como hash, nunca em texto | sim |
| quando foi cadastrada | data e hora | sim (automático) |

### Formato

| Atributo | Tipo de informação | Obrigatório |
|---|---|---|
| link do conteúdo no Instagram | endereço de post ou reel do Instagram, único na biblioteca (comparado sem parâmetros) | sim |
| nome | texto curto; pode repetir: o nome é a categoria do formato, e vários vídeos podem ter o mesmo nome | sim |
| facilidade | uma de três: Fácil, Média, Difícil | sim |
| quem mandou | a pessoa que mandou | sim (automático) |
| quando foi mandado | data e hora | sim (automático) |
| quando foi editado pela última vez | data e hora | não (automático) |

### Convite (pedido da pessoa em 18/12/2026)

| Atributo | Tipo de informação | Obrigatório |
|---|---|---|
| código do link | guardado só como hash, nunca em texto (o link aparece uma vez, ao ser gerado) | sim |
| quem convidou | a pessoa que gerou o link | sim (automático) |
| quando foi gerado | data e hora | sim (automático) |
| quando foi usado | data e hora | não (vazio até alguém criar a conta) |
| conta criada por ele | a pessoa que criou a conta com o link | não |

Um convite cria uma conta só: depois de usado, o link não funciona mais.

### Item da coleção

| Atributo | Tipo de informação | Obrigatório |
|---|---|---|
| pessoa | a dona da coleção | sim |
| formato | o formato guardado | sim |
| quando foi guardado | data e hora | sim (automático) |

Um formato aparece no máximo uma vez na coleção de cada pessoa.

## Relacionamentos

* Pessoa 1 para muitos Formato: cada formato tem uma pessoa que mandou; uma pessoa manda vários formatos.
* Pessoa muitos para muitos Formato, pela coleção: cada pessoa guarda vários formatos, e um formato pode estar na coleção de várias pessoas. O Item da coleção liga os dois.

## Exemplos

* Pessoa: nome "Ana Souza", email "ana@exemplo.com", cadastrada em 18/12/2026 10:02.
* Formato: link "https://www.instagram.com/reel/ABC123xyz/", nome "Antes e depois com corte seco", facilidade "Fácil", mandado por Ana Souza em 18/12/2026 10:15.
* Item da coleção: pessoa Ana Souza, formato "Antes e depois com corte seco", guardado em 18/12/2026 10:20.

## Dados sensíveis

* Senha das pessoas.
* Email das pessoas (dado pessoal, visível só para a equipe autenticada).
* A coleção de cada pessoa é privada: só ela vê a própria.

## Dados com arquivos ou imagens

Nenhum. O vídeo não é guardado: ele é exibido a partir do próprio Instagram pelo link.

## Implicações técnicas

* Dono dos dados: Formatos pertencem à equipe inteira (sem isolamento; "quem mandou" é só informação). Itens da coleção pertencem a uma pessoa e só ela lê ou altera os seus. Pessoas são visíveis para toda a equipe autenticada, sem a senha.
* Proteção de dados sensíveis: senha com hash forte (ex: bcrypt ou argon2); nunca devolver o hash pela API.
* Armazenamento de arquivos: nenhum. Volume estimado baixo: dezenas a poucos milhares de formatos.
* Histórico: não precisa; só o estado atual, com as datas de criação e última edição.
* Exclusão física: apagar um formato remove o formato e os itens de coleção ligados a ele, como pede spec/telas.md. Tirar da coleção remove o item.
* Carga inicial: os 73 formatos de spec/importacao.md entram uma vez, logo depois do cadastro da primeira pessoa, com ela como quem mandou e datas que preservam a ordem da planilha. A carga não roda de novo.
* Backup: o arquivo do banco de dados é o único lugar com a biblioteca da equipe e deve ter cópia de segurança.
