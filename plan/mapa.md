# Mapa do produto

Espinha dorsal (atividades na ordem de uso), e sob cada atividade as funcionalidades em ordem de essencialidade, com a fase em que cada uma entra. Serve para a pessoa ver o todo e para revisar o plano quando o escopo mudar.

Um tipo de usuário só (pessoa da equipe), então a espinha dorsal tem uma linha só. As operações da API citadas são as da tabela "Contrato da API" de spec/arquitetura.md (número entre parênteses).

## Espinha dorsal

| Ordem | Atividade | Telas (spec/telas.md) |
|---|---|---|
| 1 | Entrar na Formateca | Entrar |
| 2 | Ver a biblioteca | Biblioteca |
| 3 | Assistir o vídeo de um formato | Biblioteca, Minha coleção (no cartão) |
| 4 | Cadastrar a equipe | Equipe |
| 5 | Mandar formato | Mandar formato |
| 6 | Guardar na coleção e ver a coleção | Biblioteca (cartão), Minha coleção |
| 7 | Corrigir e apagar formatos | Mandar formato (editar), Biblioteca e Minha coleção (cartão) |

Toda tela de spec/telas.md pertence a pelo menos uma atividade: Entrar (1), Biblioteca (2, 3, 6, 7), Mandar formato (5, 7), Minha coleção (3, 6, 7), Equipe (4). A ação de sair pertence à atividade 1.

Toda função essencial de spec/visao.md aparece: mandar um formato (5), ver a biblioteca (2), assistir o vídeo (3), editar (7), apagar (7), minha coleção (6).

## Funcionalidades por atividade

### 1. Entrar na Formateca
| Funcionalidade | Operações da API | Entidade que nasce | Fase (onda) |
|---|---|---|---|
| Cadastrar a primeira pessoa e já entrar (só enquanto não existe ninguém) | (1) GET /api/inicio, (2) POST /api/inicio/primeira-pessoa | Pessoa | 1 (1.1) |
| Entrar com email e senha | (3) POST /api/sessao | | 1 (1.1) |
| Continuar entrado ao reabrir o app; aviso de sessão vencida | (4) GET /api/sessao | | 1 (1.1) |
| Sair | (5) DELETE /api/sessao | | 1 (1.1) |
| Menu da conta com nome, Equipe, tema Escuro/Claro e Sair | nenhuma nova | | 1 (1.3) |
| Biblioteca já preenchida com a planilha logo depois do primeiro acesso | (2) ampliada | instalacao (tabela técnica) | 2 (2.1) |
| Redefinir senha esquecida por comando de manutenção, a pedido (sem tela) | nenhuma | | 5 (5.3) |

### 2. Ver a biblioteca
| Funcionalidade | Operações da API | Entidade que nasce | Fase (onda) |
|---|---|---|---|
| Lista de cartões do mais novo para o mais antigo, com nome, facilidade, quem mandou e contagem | (8) GET /api/formatos | Formato | 1 (1.2) |
| Estados da lista: carregando, vazia, erro | | | 1 (1.2) |
| Barra inferior (celular) e lateral (computador); tocar no item ativo volta ao topo | | | 1 (1.3) |
| Os 73 formatos da planilha na ordem dela | | | 2 (2.1) |
| Mostrar no cartão se o formato está na minha coleção | (8) ampliada | | 3 (3.1) |
| Revisão no celular e no computador, nos dois temas | | | 5 (5.1) |

### 3. Assistir o vídeo de um formato
| Funcionalidade | Operações da API | Entidade que nasce | Fase (onda) |
|---|---|---|---|
| Vídeo do Instagram tocando no próprio cartão, carregando perto da tela, com estados de carregando e erro | | | 2 (2.2) |
| Descarregar players longe da tela sem a lista pular | | | 2 (2.2) |
| Um vídeo por vez | | | 2 (2.3) |

### 4. Cadastrar a equipe
| Funcionalidade | Operações da API | Entidade que nasce | Fase (onda) |
|---|---|---|---|
| Ver a equipe em ordem alfabética, com "Você" | (6) GET /api/pessoas | | 1 (1.3) |
| Cadastrar pessoa com nome, email e senha inicial | (7) POST /api/pessoas | | 1 (1.3) |
| Atalho "Cadastrar a equipe" na Biblioteca vazia | | | 1 (1.3) |

### 5. Mandar formato
| Funcionalidade | Operações da API | Entidade que nasce | Fase (onda) |
|---|---|---|---|
| Mandar formato com link, nome e facilidade, com as regras de campo obrigatório, link do Instagram e link repetido | (11) POST /api/formatos | | 1 (1.2) |
| Conferir o link assim que sai do campo, com "Ver na biblioteca" no link repetido | (10) POST /api/formatos/conferir-link | | 4 (4.2) |
| Botão "Colar" e tecla Enter passando de campo | | | 4 (4.2) |
| Cartão novo destacado no topo depois de mandar | | | 4 (4.2) |
| Cancelar volta ao mesmo ponto da lista; confirmar antes de descartar o que foi preenchido | | | 4 (4.2) |

### 6. Guardar na coleção e ver a coleção
| Funcionalidade | Operações da API | Entidade que nasce | Fase (onda) |
|---|---|---|---|
| Guardar e tirar da coleção no cartão ("Guardar" / "Na coleção") | (15) PUT /api/colecao/{formato_id}, (16) DELETE /api/colecao/{formato_id} | Item da coleção | 3 (3.1) |
| Tela Minha coleção, só com os formatos da pessoa, do guardado por último ao primeiro | (14) GET /api/colecao | | 3 (3.2) |
| Tirar da coleção na própria tela, com "Desfazer" | (15) reaproveitada | | 3 (3.2) |

### 7. Corrigir e apagar formatos
| Funcionalidade | Operações da API | Entidade que nasce | Fase (onda) |
|---|---|---|---|
| Apagar formato pelos três pontinhos, com confirmação; sai da coleção de todo mundo | (13) DELETE /api/formatos/{id} | | 4 (4.1) |
| Editar formato na mesma tela de Mandar formato, voltando ao mesmo ponto da lista | (9) GET /api/formatos/{id}, (12) PUT /api/formatos/{id} | | 4 (4.3) |
| Aviso de formato apagado por outra pessoa durante a edição | (9), (12) | | 4 (4.3) |

## Fechamento (fase 5, atravessa todas as atividades)
* Revisão de todas as telas no computador e no modo celular, nos dois temas, e acessibilidade (5.1).
* Mensagens de erro claras em toda ação que pode falhar (5.2).
* Conferência de segurança, cópia de segurança, comando de redefinir senha e limpeza de código morto (5.3).

## Fora do mapa (adiadas ou fora de escopo)
Busca e filtros; categorias; baixar o vídeo; remover pessoas da equipe e trocar senha pelo app; avisos de qualquer tipo.
