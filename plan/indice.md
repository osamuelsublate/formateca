# Plano de construção: Formateca

## Onde estamos
Fase ativa: 8 (convite por link, pedida em 18/12/2026: plan/fase8_convites.md)
Onda ativa: nenhuma (aguardando o teste da fase 8 pela pessoa)
Última onda concluída: 8.4 (a IA edita formatos pelo MCP, conferida pelo Claude em 18/12/2026)
Atualizado em: 18/12/2026

## Fases
| Fase | Nome | O que a pessoa consegue fazer ao final | Status | Ondas |
|---|---|---|---|---|
| 1 | Esqueleto | Criar o primeiro acesso, entrar e sair, mandar um formato e vê-lo na Biblioteca, e cadastrar outra pessoa da equipe que entra com o próprio email e senha. | concluída | 1.1, 1.2, 1.3 |
| 2 | Biblioteca com vídeos | Abrir a Biblioteca já com os 73 formatos da planilha e assistir o vídeo de cada um no próprio cartão, um de cada vez, só rolando a tela. | concluída | 2.1, 2.2, 2.3 |
| 3 | Minha coleção | Guardar formatos na própria coleção, ver só os seus na tela Minha coleção e tirar de lá, com "Desfazer". | concluída | 3.1, 3.2 |
| 4 | Corrigir e apagar | Apagar um formato com confirmação, editar nome, facilidade e link, e mandar formatos com o link conferido na hora, botão "Colar" e volta ao mesmo ponto da lista. | concluída | 4.1, 4.2, 4.3 |
| 5 | Fechamento | Usar a Formateca inteira no celular e no computador, com mensagens claras quando algo falha, dados protegidos e senha esquecida redefinida a pedido. | concluída | 5.1, 5.2, 5.3 |
| 7 | Repaginada | Usar a Formateca com a cara da referência (fundo preto, verde-limão, anel de vídeos, barra de cima no computador), com tudo funcionando como antes. | concluída | 7.1, 7.2, 7.3, 7.4, 7.5 |
| 8 | Convite por link | Gerar na Equipe um link de convite de uso único, com o qual a pessoa convidada cria a própria conta. | concluída (aguardando o teste da pessoa) | 8.1, 8.2, 8.3, 8.4 |
| 9 | Formateca no ar | Abrir a Formateca em https://formateca.samuelsublate.com.br, com os mesmos dados. | concluída (aprovada) | 9.1 |

Status: pendente, em andamento, concluída.

Total: 5 fases, 14 ondas.

Arquivos das fases:
* plan/fase1_esqueleto.md
* plan/fase2_biblioteca_com_videos.md
* plan/fase3_minha_colecao.md
* plan/fase4_corrigir_e_apagar.md
* plan/fase5_fechamento.md
* plan/fase6_mcp.md (pedida depois do plano)
* plan/fase7_repaginada.md (pedida depois do plano; spec/visual.md, revisão 5)
* plan/fase8_convites.md (pedida depois do plano; spec/visual.md, revisão 10)
* plan/fase9_hospedagem.md (pedida depois do plano; spec/arquitetura.md, 10b)

Outros arquivos: plan/mapa.md (o todo do produto) e plan/cobertura.md (conferência de que nada da spec ficou de fora).

## Como atualizar este arquivo
Combinado com a pessoa em 18/12/2026: ela testa só no fim de cada fase. Dentro de uma fase, cada onda é conferida pelo Claude (testes e navegador) e marcada como concluída; ao terminar a última onda da fase, o Claude passa o roteiro de teste da fase inteira e para até a aprovação.
Ao concluir uma onda: marcar a onda como concluída no arquivo da fase; atualizar "Onde estamos" com a próxima onda na ordem; quando todas as ondas de uma fase estiverem concluídas, marcar a fase como concluída e a próxima como em andamento. Nunca pular uma onda. Nunca iniciar uma onda cujas dependências não estejam concluídas.

## Decisões assumidas neste plano
* As tabelas do banco nascem aos poucos, cada uma na onda que primeiro precisa dela (0001_pessoa, 0002_formato, 0003_instalacao, 0004_item_colecao), em vez de todas juntas em "0001_inicial" como lista spec/arquitetura.md. As colunas, chaves e índices são exatamente os de spec/arquitetura.md.
* A importação da planilha roda dentro do cadastro da primeira pessoa (como manda spec/arquitetura.md). Como o primeiro acesso já terá sido criado nos testes da fase 1, o backend também roda a importação uma única vez ao iniciar, se ela ainda não aconteceu e já existe alguém, usando a pessoa cadastrada há mais tempo como "quem mandou".
* Até a onda 1.3 (barras de navegação), a Biblioteca tem botões provisórios "Mandar formato" e "Sair" no topo; a onda 1.3 os remove.
* Até a fase 2 (vídeos), o cartão mostra o espaço do vídeo reservado com o botão "Abrir no Instagram".
* O item "Coleção" da barra inferior e "Minha coleção" da barra lateral só aparecem na onda 3.2, quando a tela existe; o item "Editar formato" do menu de três pontinhos só aparece na onda 4.3.
* Endereços das telas: /entrar, / (Biblioteca), /mandar, /formatos/{id}/editar, /colecao, /equipe.
* O comando de manutenção para redefinir senha esquecida (sem tela) entra na fase de fechamento.
* Pedido da pessoa na fase 3 (spec/visual.md, revisão 4): só o tema claro, sem modo escuro nem troca de tema. Onde as ondas seguintes falam em "nos dois temas" ou em seletor de tema, vale só o claro.
* Pedido da pessoa na onda 1.3 (spec/visual.md, revisão 3): Mandar formato abre como janela por cima da Biblioteca (rota /mandar filha de /, que fica por trás), com "Fechar" e "Cancelar". Nas ondas seguintes, Editar formato segue o mesmo padrão (/formatos/{id}/editar abre a janela por cima da lista de onde veio), e a "volta ao mesmo ponto da lista" fica natural, porque a lista não sai da tela. O seletor de tema virou botão discreto (ícone no pé da barra lateral; item no menu da conta).
