import { useSyncExternalStore } from 'react'

/** Mesmo ponto de troca de spec/visual.md (anotado em tema/variaveis.css). */
const CONSULTA_COMPUTADOR = '(min-width: 1024px)'

function assinar(aoMudar: () => void) {
  const consulta = window.matchMedia(CONSULTA_COMPUTADOR)
  consulta.addEventListener('change', aoMudar)
  return () => consulta.removeEventListener('change', aoMudar)
}

/** true quando a tela tem a arrumação de computador (1024 px ou mais). */
export function useComputador(): boolean {
  return useSyncExternalStore(assinar, () => window.matchMedia(CONSULTA_COMPUTADOR).matches)
}
