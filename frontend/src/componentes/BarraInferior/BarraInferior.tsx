import { IconBookmark, IconBookmarkFilled, IconLayoutGrid, IconLayoutGridFilled, IconPlus } from '@tabler/icons-react'
import type { MouseEvent } from 'react'
import { NavLink, useLocation } from 'react-router'

import estilos from './BarraInferior.module.css'

/** Mandar formato abre por cima da lista em que a pessoa está (Minha coleção ou Biblioteca). */
export function enderecoMandar(pathname: string): string {
  return pathname.startsWith('/colecao') ? '/colecao/mandar' : '/mandar'
}

/** Tocar no item ativo volta a lista para o topo, como nos apps de vídeo. */
function voltarAoTopoSeAtivo(evento: MouseEvent<HTMLAnchorElement>) {
  if (evento.currentTarget.getAttribute('aria-current') === 'page') {
    evento.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

/**
 * Barra inferior do celular (spec/visual.md): Biblioteca, Mandar (no centro, numa pílula verde-limão)
 * e Coleção. Tocar no item ativo volta a lista para o topo.
 */
export function BarraInferior() {
  const { pathname } = useLocation()
  return (
    <nav className={estilos.barra} aria-label="Navegação principal">
      <NavLink to="/" end className={estilos.item} onClick={voltarAoTopoSeAtivo}>
        {({ isActive }) => (
          <>
            {isActive ? (
              <IconLayoutGridFilled size={24} aria-hidden="true" />
            ) : (
              <IconLayoutGrid size={24} stroke={1.75} aria-hidden="true" />
            )}
            <span className={estilos.rotulo}>Biblioteca</span>
          </>
        )}
      </NavLink>
      <NavLink to={enderecoMandar(pathname)} className={estilos.item}>
        <span className={estilos.pilula} aria-hidden="true">
          <IconPlus size={24} stroke={2.25} />
        </span>
        <span className={estilos.rotulo}>Mandar</span>
      </NavLink>
      <NavLink to="/colecao" className={estilos.item} onClick={voltarAoTopoSeAtivo}>
        {({ isActive }) => (
          <>
            {isActive ? (
              <IconBookmarkFilled size={24} aria-hidden="true" />
            ) : (
              <IconBookmark size={24} stroke={1.75} aria-hidden="true" />
            )}
            <span className={estilos.rotulo}>Coleção</span>
          </>
        )}
      </NavLink>
    </nav>
  )
}
