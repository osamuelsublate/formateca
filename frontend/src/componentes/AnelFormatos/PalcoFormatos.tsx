import { useEffect, useState, type ReactNode } from 'react'

import type { Formato } from '../../api/formatos'
import { AvisoNoLugar } from '../AvisoNoLugar/AvisoNoLugar'
import { AnelFormatos } from './AnelFormatos'
import { FiltroFacilidade, type Filtro } from './FiltroFacilidade'
import estilos from './PalcoFormatos.module.css'

type Props = {
  estado: 'carregando' | 'erro' | 'pronta'
  formatos: Formato[]
  destaque?: number | null
  saindo?: ReadonlySet<number>
  aoAlternarColecao: (formato: Formato) => void
  aoEditar: (formato: Formato) => void
  aoApagar: (formato: Formato) => void
  textoErro: string
  aoTentarDeNovo: () => void
  /** O que aparece quando não há nenhum formato. */
  vazio: ReactNode
}

/**
 * Biblioteca e Minha coleção: o filtro por facilidade e o anel de vídeos (spec/visual.md, revisões 7
 * a 9), ou o estado de carregando, erro ou vazio. Trocar o filtro remonta o anel, que entra girando.
 */
export function PalcoFormatos({ estado, formatos, textoErro, aoTentarDeNovo, vazio, destaque, ...anel }: Props) {
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const filtrados = filtro === 'todos' ? formatos : formatos.filter((f) => f.facilidade === filtro)

  // O formato a destacar (mandado ou editado) precisa estar no anel: volta para "Todos" se não estiver.
  useEffect(() => {
    if (destaque != null && filtro !== 'todos' && !filtrados.some((f) => f.id === destaque)) setFiltro('todos')
  }, [destaque, filtro, filtrados])

  // O filtro ficou sem nenhum formato (apagou ou tirou o último): volta para "Todos".
  useEffect(() => {
    if (filtro !== 'todos' && formatos.length > 0 && filtrados.length === 0) setFiltro('todos')
  }, [filtro, formatos.length, filtrados.length])

  if (estado === 'carregando') {
    return (
      <div className={estilos.carregando} aria-busy="true">
        <span className={estilos.girando} aria-hidden="true" />
        <span>Carregando formatos…</span>
      </div>
    )
  }

  if (estado === 'erro') {
    return (
      <div className={estilos.erro}>
        <AvisoNoLugar texto={textoErro} acao={{ texto: 'Tentar de novo', aoTocar: aoTentarDeNovo }} />
      </div>
    )
  }

  if (formatos.length === 0) return <>{vazio}</>

  return (
    <AnelFormatos
      key={filtro}
      formatos={filtrados}
      destaque={destaque}
      {...anel}
      cabecalho={<FiltroFacilidade formatos={formatos} filtro={filtro} aoMudar={setFiltro} />}
    />
  )
}
