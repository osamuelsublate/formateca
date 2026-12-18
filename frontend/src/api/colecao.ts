import { pedir } from './cliente'
import type { Formato } from './formatos'

export type FormatoNaColecao = Formato & { guardado_em: string }
export type ListaColecao = { total: number; formatos: FormatoNaColecao[] }

/** Operações 14, 15 e 16 de spec/arquitetura.md. */
export const apiColecao = {
  listar: () => pedir<ListaColecao>('GET', '/colecao'),
  guardar: (formatoId: number) => pedir<void>('PUT', `/colecao/${formatoId}`),
  tirar: (formatoId: number) => pedir<void>('DELETE', `/colecao/${formatoId}`),
}
