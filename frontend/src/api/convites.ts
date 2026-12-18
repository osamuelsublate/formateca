import type { Pessoa } from './acesso'
import { pedir } from './cliente'

export type DadosConta = { nome: string; email: string; senha: string }

/** Operações 7, 7a e 7b de spec/arquitetura.md: convite por link de uso único. */
export const apiConvites = {
  gerar: () => pedir<{ codigo: string; criado_em: string }>('POST', '/convites'),
  conferir: (codigo: string) =>
    pedir<{ convidado_por: string }>('GET', `/convites/${encodeURIComponent(codigo)}`),
  criarConta: (codigo: string, dados: DadosConta) =>
    pedir<Pessoa>('POST', `/convites/${encodeURIComponent(codigo)}/conta`, dados),
}

/** O link que quem convidou manda para a pessoa. */
export function linkDoConvite(codigo: string): string {
  return `${window.location.origin}/convite/${codigo}`
}
