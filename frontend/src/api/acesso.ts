import { pedir } from './cliente'

export type Pessoa = {
  id: number
  nome: string
  email: string
}

export type DadosPrimeiraPessoa = { nome: string; email: string; senha: string }
export type DadosEntrar = { email: string; senha: string }

/** Operações 1 a 5 de spec/arquitetura.md. */
export const apiAcesso = {
  inicio: () => pedir<{ precisa_primeiro_acesso: boolean }>('GET', '/inicio'),
  criarPrimeiraPessoa: (dados: DadosPrimeiraPessoa) => pedir<Pessoa>('POST', '/inicio/primeira-pessoa', dados),
  entrar: (dados: DadosEntrar) => pedir<Pessoa>('POST', '/sessao', dados),
  quemSouEu: () => pedir<Pessoa>('GET', '/sessao'),
  sair: () => pedir<void>('DELETE', '/sessao'),
}
