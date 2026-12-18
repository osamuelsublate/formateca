const MESES = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
const ANO_ATUAL = new Date().getFullYear()

/** "12 dez." (e o ano, se não for o atual). */
export function dataCurta(iso: string): string {
  const data = new Date(iso)
  const mes = MESES.format(data).replace(/\.?$/, '.')
  const base = `${data.getDate()} ${mes}`
  return data.getFullYear() === ANO_ATUAL ? base : `${base} ${data.getFullYear()}`
}

export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? nome
}

/** "01 de 73". */
export function contagemAnel(posicao: number, total: number): string {
  return `${String(posicao).padStart(2, '0')} de ${total}`
}
