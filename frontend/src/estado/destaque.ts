import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'

const TEMPO_DESTAQUE_MS = 3000

/**
 * Destaque de um formato no anel (spec/visual.md, revisão 7): o endereço chega com ?destaque={id}
 * depois de mandar, de editar ou de "Ver na biblioteca". A lista recarrega sem trocar pelo
 * "carregando", o anel gira até o formato (componentes/AnelFormatos) e o painel brilha 3 s.
 */
export function useDestaque(
  carregar: (silencioso: boolean) => Promise<void>,
  _formatos: { id: number }[],
  estado: 'carregando' | 'erro' | 'pronta',
): number | null {
  const [parametros, setParametros] = useSearchParams()
  const [destaque, setDestaque] = useState<number | null>(null)

  useEffect(() => {
    const id = Number(parametros.get('destaque'))
    if (!id) return
    setDestaque(id)
    setParametros({}, { replace: true })
    void carregar(true)
  }, [parametros, setParametros, carregar])

  useEffect(() => {
    if (destaque === null || estado !== 'pronta') return
    const tempo = window.setTimeout(() => setDestaque(null), TEMPO_DESTAQUE_MS)
    return () => window.clearTimeout(tempo)
  }, [destaque, estado])

  return destaque
}
