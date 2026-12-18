import type { ReactNode } from 'react'

import estilos from './EstadoVazio.module.css'

type Props = {
  icone: ReactNode
  titulo: string
  texto: string
  children?: ReactNode
}

/** Tela vazia: ícone, título de bloco, uma frase que convida e as ações (spec/visual.md). */
export function EstadoVazio({ icone, titulo, texto, children }: Props) {
  return (
    <section className={estilos.vazio}>
      <span className={estilos.icone} aria-hidden="true">
        {icone}
      </span>
      <h2 className={estilos.titulo}>{titulo}</h2>
      <p className={estilos.texto}>{texto}</p>
      {children && <div className={estilos.acoes}>{children}</div>}
    </section>
  )
}
