import { pedir } from './cliente'

export type SituacaoToken = {
  tem_token: boolean
  criado_em: string | null
  ultimo_uso_em: string | null
  endereco_mcp: string
}

export type TokenCriado = { token: string; criado_em: string; endereco_mcp: string }

/** Token pessoal do MCP (spec/mcp.md, tela "Conectar IA"). */
export const apiMcp = {
  situacao: () => pedir<SituacaoToken>('GET', '/mcp/token'),
  criar: () => pedir<TokenCriado>('POST', '/mcp/token'),
  revogar: () => pedir<void>('DELETE', '/mcp/token'),
}

/** Texto pronto para colar no Claude (ou outra IA): com ele, a IA conecta o MCP sozinha. */
export function textoParaIA(endereco: string, token: string): string {
  return `Conecte o MCP da Formateca para eu cadastrar formatos de anúncio conversando com você.

A Formateca é a biblioteca de formatos de anúncios da minha equipe: cada formato é um vídeo de referência do Instagram (post ou reel) com um nome e uma facilidade de reproduzir (Fácil, Médio ou Difícil).

Dados da conexão (servidor MCP remoto, transporte HTTP / Streamable HTTP):
- Nome: formateca
- Endereço: ${endereco}
- Cabeçalho: Authorization: Bearer ${token}

Como conectar:
- Se você for o Claude Code, rode este comando:
  claude mcp add --transport http formateca ${endereco} --header "Authorization: Bearer ${token}"
- Se for outro app de IA, adicione um servidor MCP remoto com o nome, o endereço e o cabeçalho acima nas configurações de conectores ou de MCP. Se você não conseguir configurar sozinho, me diga exatamente onde clicar.

Depois de conectar, teste chamando a ferramenta listar_formatos e me diga quantos formatos a biblioteca tem.

A partir daí, quando eu mandar um link do Instagram:
1. Use conferir_link. Se o link não for de um post ou reel, ou se já estiver na biblioteca, me avise (com o nome do formato que já existe) e não cadastre.
2. Se eu não disser o nome ou a facilidade, pergunte. Pode sugerir um nome curto que descreva o formato, mas confirme comigo.
3. Use cadastrar_formato e me confirme o que foi cadastrado.

Quando eu pedir para mudar um formato (nome, facilidade ou link):
1. Ache o formato com listar_formatos e me confirme qual é (nome e link).
2. Use editar_formato só com o que muda e me diga como ficou.

Esse token é pessoal: os formatos cadastrados com ele aparecem como mandados por mim. Não mostre o token para outras pessoas.`
}
