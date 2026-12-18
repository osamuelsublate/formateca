<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="frontend/public/marca/formateca-horizontal.svg">
  <source media="(prefers-color-scheme: light)" srcset="frontend/public/marca/formateca-horizontal-fundo-claro.svg">
  <img alt="Formateca" src="frontend/public/marca/formateca-horizontal-fundo-claro.svg" width="420">
</picture>

<br>
<br>

**A biblioteca de formatos de anúncios da equipe.**<br>
Cada formato é um vídeo de referência do Instagram, com nome e facilidade de reproduzir,<br>
tocando dentro do próprio app, numa roda que gira com o dedo.

<br>

[![No ar](https://img.shields.io/badge/no%20ar-formateca.samuelsublate.com.br-C4EE52?style=for-the-badge&labelColor=0A0A0A)](https://formateca.samuelsublate.com.br)

![React](https://img.shields.io/badge/React_19-0A0A0A?style=flat-square&logo=react&logoColor=C4EE52)
![TypeScript](https://img.shields.io/badge/TypeScript-0A0A0A?style=flat-square&logo=typescript&logoColor=C4EE52)
![Vite](https://img.shields.io/badge/Vite-0A0A0A?style=flat-square&logo=vite&logoColor=C4EE52)
![FastAPI](https://img.shields.io/badge/FastAPI-0A0A0A?style=flat-square&logo=fastapi&logoColor=C4EE52)
![Python](https://img.shields.io/badge/Python_3.13-0A0A0A?style=flat-square&logo=python&logoColor=C4EE52)
![SQLite](https://img.shields.io/badge/SQLite-0A0A0A?style=flat-square&logo=sqlite&logoColor=C4EE52)
![MCP](https://img.shields.io/badge/MCP-0A0A0A?style=flat-square&logo=anthropic&logoColor=C4EE52)
![Caddy](https://img.shields.io/badge/Caddy-0A0A0A?style=flat-square&logo=caddy&logoColor=C4EE52)

</div>

<br>

<div align="center">
  <img src="docs/imagens/biblioteca-computador.jpg" alt="A Biblioteca no computador: a roda de vídeos com o formato da frente em destaque" width="100%">
</div>

<br>

<table>
  <tr>
    <td width="34%" align="center"><img src="docs/imagens/biblioteca-celular.jpg" alt="A Biblioteca no celular" width="100%"></td>
    <td width="66%" align="center"><img src="docs/imagens/entrar.jpg" alt="A tela de entrar com o logo vertical" width="100%"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>No celular</b>, a roda gira com o dedo</sub></td>
    <td align="center"><sub><b>Entrar</b>, com a identidade da marca</sub></td>
  </tr>
</table>

---

## ▍ O que é

Quem cria conteúdo vive guardando referências: um reel com um corte bom, um gancho que prende, um jeito novo de mostrar produto. A Formateca junta tudo isso num lugar só, para a equipe consultar na hora de gravar e reproduzir.

O ponto central é **o menor atrito possível**: o vídeo toca dentro do app, sem abrir outra tela; mandar um formato novo é colar o link, dar um nome e escolher a facilidade.

## ▍ O que dá para fazer

| | |
|---|---|
| 🎞️ **Biblioteca em roda** | Todos os formatos numa roda 3D. O da frente toca ali mesmo; os do lado mostram a capa, com reflexo no chão. Gira arrastando, com a rodinha, com as setas ou tocando num painel. |
| 🟢 **Filtro por facilidade** | Todos · Fácil · Médio · Difícil, com a contagem de cada um. |
| ➕ **Mandar formato** | Cola o link do Instagram, escolhe um nome (o campo sugere os que já existem) e a facilidade. O link é conferido na hora: não deixa repetir. |
| 🔖 **Minha coleção** | Cada pessoa guarda os formatos que quer gravar, com "Desfazer". |
| ✏️ **Editar e apagar** | Pelos três pontinhos, com confirmação antes de apagar. |
| ✉️ **Convite por link** | Ninguém cria senha para ninguém: a Equipe gera um link de uso único, e a pessoa convidada cria a própria conta. |
| 🤖 **Conectar IA** | Cada pessoa cria o próprio token e cola um texto pronto no Claude (ou outra IA): a IA passa a cadastrar e editar formatos conversando. |

## ▍ Conecte uma IA (MCP)

A Formateca tem um servidor [MCP](https://modelcontextprotocol.io) em `/mcp` (Streamable HTTP), com token pessoal no cabeçalho `Authorization: Bearer`. Os formatos cadastrados pela IA aparecem como mandados pela dona do token.

| Ferramenta | O que faz |
|---|---|
| `conferir_link` | Diz se o link é de um post ou reel do Instagram e se já está na biblioteca. |
| `cadastrar_formato` | Cadastra um formato novo, com as mesmas regras do app. |
| `editar_formato` | Muda o nome, a facilidade ou o link, só o que vier. |
| `listar_formatos` | Lista os formatos, com filtro por facilidade e por trecho do nome. |

No Claude Code:

```bash
claude mcp add --transport http formateca https://formateca.samuelsublate.com.br/mcp \
  --header "Authorization: Bearer SEU_TOKEN"
```

O token é criado no próprio app, na tela **Conectar IA**, que já entrega o texto pronto para colar na IA.

## ▍ Como funciona por dentro

```mermaid
flowchart LR
    A["📱 Navegador<br/>React 19 + Vite"] -- "/api" --> C
    B["🤖 IA<br/>Claude, etc."] -- "/mcp + token" --> C
    subgraph S["Servidor"]
      CA["Caddy<br/>HTTPS"] --> C["FastAPI<br/>regras do app"]
      C --> D[("SQLite<br/>WAL")]
    end
    A -. "player do Instagram" .-> I["Instagram"]
```

* **Frontend:** React 19, TypeScript, Vite, React Router, Radix (comportamento de janelas e menus) e CSS próprio, com todas as cores e medidas em variáveis. Uma tela só para celular e computador.
* **Backend:** FastAPI, SQLModel, Alembic (mudanças numeradas do banco), SQLite em modo WAL. Senhas com Argon2; sessão em cookie `HttpOnly` assinado.
* **MCP:** biblioteca oficial `mcp`, montada no próprio FastAPI e reaproveitando as mesmas regras da API (nenhuma regra duplicada).
* **Vídeos:** o player público do Instagram, recortado no vídeo. O app não guarda vídeo nenhum, só o link.
* **No ar:** Caddy (HTTPS automático) na frente, backend como serviço do sistema, sem Docker.

## ▍ Rodar no seu computador

Precisa de [uv](https://docs.astral.sh/uv/) e [Node](https://nodejs.org/) 22+. O backend usa Python 3.13; se ele não estiver instalado, rode o `uv sync` com `UV_PYTHON_DOWNLOADS=automatic` para o uv baixar.

```bash
# 1. Backend (http://127.0.0.1:8000)
cd backend
cp .env.example .env          # troque FORMATECA_CHAVE_SESSAO por uma chave aleatória
uv sync
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000
```

```bash
# 2. Frontend (http://localhost:5190)
cd frontend
npm install
npm run dev
```

Na primeira vez, a tela Entrar pede o primeiro acesso. Depois, a equipe entra por convite.

```bash
# Testes do backend
cd backend && uv run pytest -q

# Tipos do frontend
cd frontend && npm run conferir
```

## ▍ Pastas

```
formateca/
├── backend/            API, MCP e regras (FastAPI + SQLite)
│   ├── app/            acesso, pessoas, convites, formatos, coleção, mcp
│   ├── migracoes/      mudanças numeradas do banco (Alembic)
│   └── testes/         testes do backend
├── frontend/           o app (React + Vite)
│   ├── public/marca/   o logo em todas as versões
│   └── src/            telas, componentes, estado e tema
├── spec/               como o app deve funcionar (a fonte da verdade)
├── plan/               fases e ondas de construção
└── docs/imagens/       imagens deste README
```

## ▍ Identidade visual

<div align="center">
  <img src="docs/imagens/marca-previa.png" alt="Todas as versões do logo da Formateca" width="80%">
</div>

<br>

Três lombadas de biblioteca que também são quadros de vídeo; a terceira, encostada, é verde. A palavra é Plus Jakarta Sans ExtraBold, a mesma fonte do app.

<div align="center">

![Verde-limão](https://img.shields.io/badge/%23C4EE52-Verde--lim%C3%A3o-C4EE52?style=for-the-badge&labelColor=C4EE52)
![Preto](https://img.shields.io/badge/%230A0A0A-Preto-0A0A0A?style=for-the-badge&labelColor=0A0A0A)
![Branco](https://img.shields.io/badge/%23FFFFFF-Branco-FFFFFF?style=for-the-badge&labelColor=FFFFFF)

</div>

## ▍ Como foi feito

A Formateca foi construída a partir de uma especificação escrita antes do código: o que o app faz, quem usa, cada tela, o visual decidido por uma mesa de design, os dados e a arquitetura ficam em [`spec/`](spec/), e o plano em fases e ondas, cada uma conferida no navegador antes da próxima, fica em [`plan/`](plan/).

<br>

<div align="center">
  <img src="frontend/public/marca/formateca-icone-escuro.svg" alt="" width="56">
  <br>
  <sub>Feito para quem grava todo dia.</sub>
</div>
