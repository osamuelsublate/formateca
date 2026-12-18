import type { CSSProperties } from 'react'

import estilos from './Esqueleto.module.css'

type Props = {
  largura?: CSSProperties['width']
  altura?: CSSProperties['height']
  proporcao?: CSSProperties['aspectRatio']
  canto?: CSSProperties['borderRadius']
  className?: string
}

/** Bloco que pisca devagar no lugar do conteúdo que ainda está carregando. */
export function Esqueleto({ largura = '100%', altura, proporcao, canto, className }: Props) {
  return (
    <div
      aria-hidden="true"
      className={`${estilos.esqueleto} ${className ?? ''}`}
      style={{ width: largura, height: altura, aspectRatio: proporcao, borderRadius: canto }}
    />
  )
}
