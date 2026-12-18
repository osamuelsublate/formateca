import { pedir } from './cliente'

export type Facilidade = 'facil' | 'media' | 'dificil'

export type Formato = {
  id: number
  nome: string
  facilidade: Facilidade
  /** Endereço normalizado do post, usado em "Abrir no Instagram". */
  link: string
  /** Endereço do player do Instagram. */
  incorporacao: string
  mandado_por: { id: number; nome: string }
  mandado_em: string
  editado_em: string | null
  /** Se o formato está na coleção de quem está entrado. */
  na_minha_colecao: boolean
}

export type ListaFormatos = { total: number; formatos: Formato[] }

export type DadosFormato = { link: string; nome: string; facilidade: Facilidade }

export type ConferenciaLink = { link_normalizado: string; repetido: { id: number; nome: string } | null }

/** Operações 8 a 13 de spec/arquitetura.md. */
export const apiFormatos = {
  listar: () => pedir<ListaFormatos>('GET', '/formatos'),
  obter: (id: number) => pedir<Formato>('GET', `/formatos/${id}`),
  conferirLink: (link: string, formatoEmEdicaoId?: number) =>
    pedir<ConferenciaLink>('POST', '/formatos/conferir-link', {
      link,
      formato_em_edicao_id: formatoEmEdicaoId ?? null,
    }),
  mandar: (dados: DadosFormato) => pedir<Formato>('POST', '/formatos', dados),
  editar: (id: number, dados: DadosFormato) => pedir<Formato>('PUT', `/formatos/${id}`, dados),
  apagar: (id: number) => pedir<void>('DELETE', `/formatos/${id}`),
}

export const NOMES_FACILIDADE: Record<Facilidade, string> = {
  facil: 'Fácil',
  media: 'Médio',
  dificil: 'Difícil',
}

export const NIVEL_FACILIDADE: Record<Facilidade, 1 | 2 | 3> = {
  facil: 1,
  media: 2,
  dificil: 3,
}
