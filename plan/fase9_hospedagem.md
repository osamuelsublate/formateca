# Fase 9: Formateca no ar

Pedido da pessoa em 18/12/2026: tirar a coleção n8n do KVM 1 "samuel.sublate", colocar a Formateca lá com o Caddy e criar um subdomínio. Especificação: spec/arquitetura.md, "10b. Hospedagem".

O que a pessoa consegue fazer ao final: abrir https://formateca.samuelsublate.com.br no celular e no computador, entrar com o mesmo email e senha, e ver os mesmos formatos.

## Onda 9.1: Publicar
Status: concluída (conferida pelo Claude em 18/12/2026): subdomínio criado; backend no servidor como serviço `formateca` (Python 3.13.18, migração 0007, 73 formatos e 1 pessoa levados do computador); coleção n8n parada (container "Exited", nada apagado); nginx desligado; Caddy 2.11.9 com certificado do Let's Encrypt; de fora: site, telas, `/api/inicio`, logo, favicon e manifest com 200, login errado com 401, MCP sem token com 401, dashboard 8080 intacto. Aprovada pela pessoa em 18/12/2026.
Tarefas:
1. Subdomínio `formateca` na Hostinger (A e AAAA para o servidor).
2. Pacote: frontend construído; backend sem `.venv`, `dados` e `.env`; cópia consistente do banco atual.
3. Servidor: usuário `formateca`, pastas em `/opt/formateca`, uv, Python 3.13, dependências, `.env` com chave nova, serviço `formateca` em 127.0.0.1:8100.
4. Parar a coleção n8n sem apagar nada; desligar o nginx (configuração guardada); instalar o Caddy com HTTPS para o subdomínio.
5. Conferir: HTTPS válido, tela Entrar, `/api/inicio`, MCP respondendo 401 sem token, dashboard 8080 intacto.
