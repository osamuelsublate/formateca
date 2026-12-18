# Visão

## Nome provisório

Formateca

## O que o app faz

A Formateca é uma biblioteca de formatos de anúncios. A pessoa manda o link de um conteúdo do Instagram, dá um nome ao formato e diz a facilidade de reproduzir. A biblioteca mostra todos os formatos com o vídeo de cada um, que pode ser assistido dentro do próprio app, para servir de referência na hora de reproduzir o formato.

## Solução atual e por que falha

Assumido: hoje as referências ficam espalhadas, salvas no próprio Instagram ou em links soltos, sem nome nem indicação de facilidade, e é difícil achar e rever um formato quando precisa reproduzir.

## Funções essenciais da primeira versão

* Mandar um formato: link do conteúdo no Instagram, nome e facilidade.
* Ver a biblioteca com todos os formatos.
* Assistir o vídeo de cada formato dentro do app.
* Editar um formato.
* Apagar um formato.
* Minha coleção: cada pessoa guarda os formatos da biblioteca que quiser, e só ela vê a própria coleção.

## Fora de escopo

* Busca e filtros.
* Categorias.
* Baixar o vídeo.

## Perfil da pessoa

Clara: descreveu funções e informações por conta própria. Vocabulário: "biblioteca", "formato", "formatos de anúncios", "facilidade", "link do conteúdo", "vídeo", "reproduzir".

## Implicações técnicas

* Tipo de uso: uso de negócio por uma equipe pequena (a dona e os criadores de conteúdo), com biblioteca compartilhada; definido em spec/usuarios.md. Assumido na etapa 6: corrigido aqui o "uma pessoa só" da etapa 1, que contradizia spec/usuarios.md.
* Celular como uso principal; funcionar bem também no computador (definido em spec/usuarios.md; assumido na etapa 6: corrigido aqui o "computador como uso principal" da etapa 1).
* Integração externa: exibir o vídeo de posts públicos do Instagram dentro do app a partir do link (incorporação do post), sem conta nem chave de serviço.
* Precisa de internet para tocar os vídeos, já que eles vêm do Instagram.
* Importação: a planilha de formatos que a pessoa já tem entra uma vez, no início, só com nome, facilidade e link do Instagram (detalhes em spec/importacao.md). Depois disso, os formatos são cadastrados um a um.
