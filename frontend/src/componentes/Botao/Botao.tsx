import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'

import estilos from './Botao.module.css'

type Variante = 'principal' | 'secundario' | 'perigo' | 'texto'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'> & {
  variante?: Variante
  /** Mostra o indicador girando e o texto no gerúndio, e ignora novos toques. */
  ocupado?: boolean
  textoOcupado?: string
  larguraTotal?: boolean
  icone?: ReactNode
  ref?: Ref<HTMLButtonElement>
}

/**
 * Botão da Formateca (spec/visual.md, Componentes > Botões).
 * Nunca fica desabilitado sem explicação: ocupado mostra o que está acontecendo.
 */
export function Botao({
  variante = 'principal',
  ocupado = false,
  textoOcupado,
  larguraTotal = false,
  icone,
  type = 'button',
  className,
  onClick,
  children,
  ...resto
}: Props) {
  const classes = [estilos.botao, estilos[variante], larguraTotal ? estilos.larguraTotal : '', className ?? '']
    .filter(Boolean)
    .join(' ')

  return (
    <button
      {...resto}
      type={type}
      className={classes}
      aria-busy={ocupado || undefined}
      aria-disabled={ocupado || undefined}
      onClick={(evento) => {
        if (ocupado) {
          evento.preventDefault()
          return
        }
        onClick?.(evento)
      }}
    >
      {ocupado ? <span className={estilos.girando} aria-hidden="true" /> : icone}
      <span>{ocupado && textoOcupado ? textoOcupado : children}</span>
    </button>
  )
}
