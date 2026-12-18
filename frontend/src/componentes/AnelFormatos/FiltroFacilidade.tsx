import { useLayoutEffect, useRef, useState } from 'react'

import { NOMES_FACILIDADE, type Facilidade, type Formato } from '../../api/formatos'
import estilos from './FiltroFacilidade.module.css'

export type Filtro = 'todos' | Facilidade

const OPCOES: Filtro[] = ['todos', 'facil', 'media', 'dificil']

type Props = {
  formatos: Formato[]
  filtro: Filtro
  aoMudar: (filtro: Filtro) => void
}

/**
 * Fila de filtro em cima do anel (spec/visual.md, revisões 8 e 9), no lugar da fila de categorias da
 * referência e no mesmo estilo: nome e contagem, o ativo em branco com o ponto verde-limão embaixo.
 */
export function FiltroFacilidade({ formatos, filtro, aoMudar }: Props) {
  const fila = useRef<HTMLDivElement>(null)
  const [ponto, setPonto] = useState<number | null>(null)

  const contagem = (opcao: Filtro) =>
    opcao === 'todos' ? formatos.length : formatos.filter((f) => f.facilidade === opcao).length

  // O ponto desliza até o filtro ativo.
  useLayoutEffect(() => {
    const medir = () => {
      const ativo = fila.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
      setPonto(ativo ? ativo.offsetLeft + ativo.offsetWidth / 2 : null)
    }
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [filtro, formatos.length])

  return (
    <div ref={fila} className={estilos.fila} role="group" aria-label="Filtrar por facilidade">
      {OPCOES.map((opcao) => {
        const n = contagem(opcao)
        return (
          <button
            key={opcao}
            type="button"
            className={estilos.opcao}
            aria-pressed={opcao === filtro}
            disabled={n === 0 && opcao !== 'todos'}
            onClick={() => aoMudar(opcao)}
          >
            {opcao === 'todos' ? 'Todos' : NOMES_FACILIDADE[opcao]}
            <b className={estilos.numero}>{n}</b>
          </button>
        )
      })}
      {ponto !== null && (
        <i className={estilos.ponto} style={{ transform: `translateX(${ponto}px)` }} aria-hidden="true" />
      )}
    </div>
  )
}
