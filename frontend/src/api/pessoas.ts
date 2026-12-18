import type { Pessoa } from './acesso'
import { pedir } from './cliente'

/** Operação 6 de spec/arquitetura.md. Pessoas novas entram por convite (api/convites.ts). */
export const apiPessoas = {
  listar: () => pedir<Pessoa[]>('GET', '/pessoas'),
}
