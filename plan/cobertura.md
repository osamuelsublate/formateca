# Matriz de cobertura

Conferência feita em 18/12/2026, antes de gravar o plano. Notação: "1.2 t3.1" = onda 1.2, tarefa 3.1.

## 1. Telas de spec/telas.md

Cada tela é criada em exatamente uma onda; as demais são refinamentos.

| Tela | Criada em | Refinada em |
|---|---|---|
| 1. Entrar | 1.1 | 2.1 (cai na Biblioteca preenchida), 5.1, 5.2 |
| 2. Biblioteca | 1.2 (a página provisória da 1.1 não é a tela real) | 1.3, 2.1, 2.2, 2.3, 3.1, 4.1, 4.2, 4.3, 5.1, 5.2 |
| 3. Mandar formato | 1.2 | 1.3, 4.2, 4.3, 5.1, 5.2 |
| 4. Minha coleção | 3.2 | 4.1, 4.2, 4.3, 5.1, 5.2 |
| 5. Equipe | 1.3 | 5.1, 5.2 |
| Ação de sair (todas as telas) | 1.1 (botão provisório), 1.3 (menu da conta e barra lateral) | 5.3 |

## 2. Telas de spec/visual.md no "Ler antes" da onda que as cria

| Seção de spec/visual.md | Onda que cria a tela | Está no "Ler antes"? |
|---|---|---|
| Telas > Entrar | 1.1 | sim |
| Telas > Biblioteca | 1.2 | sim |
| Telas > Mandar formato | 1.2 | sim |
| Telas > Equipe | 1.3 | sim |
| Telas > Minha coleção | 3.2 | sim |
| Navegação (casca, menu da conta) | 1.3 | sim |

## 3. Operações da API (spec/arquitetura.md, seção 7)

Cada operação é criada em exatamente uma onda. "Ampliada" quer dizer que uma onda posterior acrescenta um campo ou passo previsto na própria spec, sem criar a operação de novo.

| # | Operação | Onda | Observação |
|---|---|---|---|
| 1 | GET /api/inicio | 1.1 t4.1 | |
| 2 | POST /api/inicio/primeira-pessoa | 1.1 t4.2 | ampliada em 2.1 t4 (importação) |
| 3 | POST /api/sessao | 1.1 t4.3 | |
| 4 | GET /api/sessao | 1.1 t4.4 | |
| 5 | DELETE /api/sessao | 1.1 t4.5 | |
| 6 | GET /api/pessoas | 1.3 t1.1 | |
| 7 | POST /api/pessoas | 1.3 t1.2 | |
| 8 | GET /api/formatos | 1.2 t3.2 | ampliada em 3.1 t3 (`na_minha_colecao`) |
| 9 | GET /api/formatos/{id} | 4.3 t1.1 | |
| 10 | POST /api/formatos/conferir-link | 4.2 t1 | |
| 11 | POST /api/formatos | 1.2 t3.1 | |
| 12 | PUT /api/formatos/{id} | 4.3 t1.2 | |
| 13 | DELETE /api/formatos/{id} | 4.1 t1 | |
| 14 | GET /api/colecao | 3.2 t1 | |
| 15 | PUT /api/colecao/{formato_id} | 3.1 t2.1 | reaproveitada pelo "Desfazer" em 3.2 t3 |
| 16 | DELETE /api/colecao/{formato_id} | 3.1 t2.2 | |

16 operações, cada uma criada uma vez.

## 4. Entidades de spec/dados.md

| Entidade | Tabela | Criada em | Mudança no banco |
|---|---|---|---|
| Pessoa | `pessoa` | 1.1 t3.1 | 0001_pessoa |
| Formato | `formato` | 1.2 t1 | 0002_formato |
| Item da coleção | `item_colecao` | 3.1 t1 | 0004_item_colecao |
| (técnica, de spec/arquitetura.md) marca da importação | `instalacao` | 2.1 t1 | 0003_instalacao |

Cada entidade criada uma vez. Nenhuma onda apaga ou recria o banco.

## 5. Regras de negócio de spec/telas.md

| Regra | Tarefas que a citam |
|---|---|
| Mandar formato sem link, nome ou facilidade | 1.2 t3.1, 1.2 t7.3, 4.3 t1.2 |
| Mandar link que não seja de um conteúdo do Instagram | 1.2 t3.1, 4.2 t1, 4.3 t1.2 |
| Mandar um link que já está na biblioteca (também ao editar) | 1.2 t3.1, 4.2 t1, 4.3 t1.2 |
| Apagar formato sem confirmar | 4.1 t3, 4.1 t4 |
| Cadastrar um email que já tem acesso | 1.3 t1.2, 1.3 t6 |
| Ver a coleção de outra pessoa | 3.1 t2, 3.1 t3, 3.2 t1, 5.3 t1 |
| Usar qualquer tela, exceto Entrar, sem estar autenticado | 1.1 t3.2, 1.1 t5, 5.3 t1 |
| Quando um formato é apagado, sai da coleção de todo mundo | 3.1 t1, 4.1 t1 |
| Cadastrar a primeira pessoa só enquanto não existe ninguém (Implicações técnicas) | 1.1 t4.2 |

## 6. Funções essenciais de spec/visao.md

| Função | Onda |
|---|---|
| Mandar um formato (link, nome e facilidade) | 1.2 |
| Ver a biblioteca com todos os formatos | 1.2 (preenchida pela planilha em 2.1) |
| Assistir o vídeo de cada formato dentro do app | 2.2, 2.3 |
| Editar um formato | 4.3 |
| Apagar um formato | 4.1 |
| Minha coleção (só a pessoa vê) | 3.1, 3.2 |

## 7. Funções da primeira versão de spec/telas.md (lista fechada)

| Função | Onda |
|---|---|
| Entrar e sair com email e senha | 1.1 |
| Cadastrar a primeira pessoa | 1.1 |
| Cadastrar pessoas da equipe | 1.3 |
| Mandar um formato | 1.2 |
| Ver a biblioteca com todos os formatos | 1.2 |
| Assistir o vídeo de um formato dentro do app | 2.2 |
| Editar um formato | 4.3 |
| Apagar um formato | 4.1 |
| Pôr um formato na própria coleção e tirar dele | 3.1 |
| Ver a própria coleção | 3.2 |

## 8. Funções adiadas e fora de escopo

| Função | No plano? |
|---|---|
| Busca e filtros | não |
| Categorias | não |
| Baixar o vídeo | não |
| Remover pessoas da equipe e trocar senha (pelo app) | não (o comando de manutenção de spec/arquitetura.md, rodado pelo Claude a pedido, não é tela nem função do app; entra em 5.3 t4) |
| Avisos de qualquer tipo | não (os avisos flutuantes de confirmação de ação são parte da interface, não notificações) |

5.3 t6 confere que nenhuma delas entrou.

## 9. Processamento em segundo plano (spec/arquitetura.md, seção 8)

Nenhum item: a spec não tem avisos nem tarefas agendadas. O único trabalho automático, a cópia de segurança ao iniciar o backend, está em 1.1 t2.6 e t2.7, e é conferido em 5.3 t5. A importação única da planilha está em 2.1.

## 10. Importação de dados existentes (spec/importacao.md)

| Item | Onda |
|---|---|
| 73 formatos no CSV, na ordem, com facilidade convertida | 2.1 t2 |
| Link normalizado sem parâmetros, /reels/ aceito | 1.2 t2 (regra), 2.1 t3 |
| Primeira pessoa como quem mandou; ordem da planilha preservada pelas datas | 2.1 t3 |
| Roda uma vez, logo depois do cadastro da primeira pessoa | 2.1 t4, t5 (caso do banco de teste), t1 (marca) |
| Linha com link já na biblioteca é pulada | 2.1 t3, t6 |

## 11. Interações especiais de spec/visual.md e spec/arquitetura.md

| Interação | Onda |
|---|---|
| Tema escuro/claro aplicado antes da primeira pintura | 1.1 t6.3 (script), 1.3 t2 (troca) |
| Tocar no item ativo da barra volta ao topo | 1.3 t3.1 |
| Player carrega perto da tela, fila de 3, descarrega longe | 2.2 t4, t5 |
| Estados do vídeo (carregando, erro em 10 s) | 2.2 t3 |
| Um vídeo por vez | 2.3 |
| Botão da coleção otimista | 3.1 t5 |
| "Desfazer" ao tirar da coleção | 3.2 t3 |
| Saída animada do cartão e foco no seguinte | 3.2 t3, 4.1 t4 |
| "Colar" | 4.2 t3 |
| Rolar até um cartão e destacar (`?destaque`) | 4.2 t4 |
| Guardar e restaurar a posição de rolagem | 4.2 t5, 4.3 t2 e t5 |
| Confirmar descarte de formulário preenchido | 4.2 t6, 4.3 t3 |

## 12. Dependências entre ondas

| Onda | Depende de |
|---|---|
| 1.1 | nenhuma |
| 1.2 | 1.1 |
| 1.3 | 1.2 |
| 2.1 | 1.1, 1.2 |
| 2.2 | 1.2, 2.1 |
| 2.3 | 2.2 |
| 3.1 | 1.2, 1.3, 2.2 |
| 3.2 | 1.3, 2.3, 3.1 |
| 4.1 | 3.1, 3.2 |
| 4.2 | 1.2, 1.3, 2.2, 3.2, 4.1 |
| 4.3 | 4.1, 4.2 |
| 5.1 | 4.3 |
| 5.2 | 5.1 |
| 5.3 | 5.2 |

Toda onda depende só de ondas com número menor: o grafo não tem ciclos e a numeração segue a ordem de dependência.

## Resultado
Nada descoberto e nada coberto duas vezes como criação.
