/**
 * Única porta do frontend para o backend. Só JSON, com o cookie de sessão.
 * Erros chegam no formato {codigo, mensagem, detalhes} e viram ErroApi.
 */

export class ErroApi extends Error {
  readonly status: number
  readonly codigo: string
  readonly detalhes: Record<string, unknown>

  constructor(status: number, codigo: string, mensagem: string, detalhes: Record<string, unknown> = {}) {
    super(mensagem)
    this.status = status
    this.codigo = codigo
    this.detalhes = detalhes
  }

  /** Nome do campo recusado pelo backend, quando o erro é campo_invalido. */
  get campo(): string | undefined {
    const campo = this.detalhes.campo
    return typeof campo === 'string' ? campo : undefined
  }
}

let aoPerderSessao: (() => void) | null = null

/** A sessão registra aqui o que fazer quando o backend responde 401. */
export function quandoPerderSessao(ouvinte: (() => void) | null): void {
  aoPerderSessao = ouvinte
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE'

export async function pedir<T>(metodo: Metodo, caminho: string, corpo?: unknown): Promise<T> {
  const cabecalhos: Record<string, string> = { Accept: 'application/json' }
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json'

  let resposta: Response
  try {
    resposta = await fetch(`/api${caminho}`, {
      method: metodo,
      credentials: 'same-origin',
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    })
  } catch {
    throw new ErroApi(0, 'sem_conexao', 'Não deu para falar com a Formateca.')
  }

  // O backend desligado ou fora do ar chega como 502/503/504: para a pessoa é o mesmo que sem conexão.
  if (resposta.status === 502 || resposta.status === 503 || resposta.status === 504) {
    throw new ErroApi(0, 'sem_conexao', 'Não deu para falar com a Formateca.')
  }

  if (resposta.status === 204) return undefined as T

  let dados: unknown = null
  try {
    dados = await resposta.json()
  } catch {
    dados = null
  }

  if (!resposta.ok) {
    const erro = (dados ?? {}) as { codigo?: string; mensagem?: string; detalhes?: Record<string, unknown> }
    if (resposta.status === 401) aoPerderSessao?.()
    throw new ErroApi(
      resposta.status,
      erro.codigo ?? 'erro_desconhecido',
      erro.mensagem ?? 'Algo deu errado.',
      erro.detalhes ?? {},
    )
  }

  return dados as T
}
