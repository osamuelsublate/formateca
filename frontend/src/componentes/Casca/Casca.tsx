import { useEffect } from 'react'
import { Outlet } from 'react-router'

import { useComputador } from '../../estado/tela'
import { BarraInferior } from '../BarraInferior/BarraInferior'
import { BarraTopo } from '../BarraTopo/BarraTopo'
import estilos from './Casca.module.css'

/**
 * Casca das telas autenticadas: barra inferior no celular, barra de cima no computador (spec/visual.md, revisão 6).
 * Os formulários (Mandar formato, Cadastrar pessoa) abrem em janelas por cima, sem sair da casca.
 * Avisa o CSS dos avisos flutuantes se há barra embaixo (para subirem acima dela).
 */
export function Casca() {
  const computador = useComputador()
  const comBarraInferior = !computador

  useEffect(() => {
    const raiz = document.documentElement
    raiz.dataset.casca = computador ? 'topo' : 'barra-inferior'
    return () => {
      delete raiz.dataset.casca
    }
  }, [computador])

  return (
    <div className={estilos.casca}>
      {computador && <BarraTopo />}
      <div className={`${estilos.conteudo} ${comBarraInferior ? estilos.comBarraInferior : ''}`}>
        <Outlet />
      </div>
      {comBarraInferior && <BarraInferior />}
    </div>
  )
}
