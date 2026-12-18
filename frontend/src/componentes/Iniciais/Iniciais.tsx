import estilos from './Iniciais.module.css'

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return '?'
  const primeira = partes[0][0] ?? ''
  const ultima = partes.length > 1 ? (partes[partes.length - 1][0] ?? '') : ''
  return (primeira + ultima).toLocaleUpperCase('pt-BR')
}

/** Círculo com as iniciais da pessoa (decorativo: o nome aparece em texto ao lado ou no rótulo). */
export function Iniciais({ nome, tamanho = 'normal' }: { nome: string; tamanho?: 'normal' | 'pequeno' }) {
  const classeTamanho = tamanho === 'pequeno' ? estilos.pequeno : ''
  return (
    <span className={`${estilos.circulo} ${classeTamanho}`} aria-hidden="true">
      {iniciais(nome)}
    </span>
  )
}
