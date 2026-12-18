import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import { AvisoFlutuante, type Aviso } from '../componentes/AvisoFlutuante/AvisoFlutuante'

type NovoAviso = Omit<Aviso, 'id'>

const ContextoAvisos = createContext<((aviso: NovoAviso) => void) | null>(null)

let proximoId = 1

/** Avisos flutuantes de sucesso e de erro de ações rápidas (spec/visual.md). */
export function ProvedorAvisos({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])

  const mostrar = useCallback((aviso: NovoAviso) => {
    const id = proximoId++
    // Um aviso por vez: o novo substitui o anterior.
    setAvisos([{ ...aviso, id }])
  }, [])

  const fechar = useCallback((id: number) => {
    setAvisos((atuais) => atuais.filter((aviso) => aviso.id !== id))
  }, [])

  const valor = useMemo(() => mostrar, [mostrar])

  return (
    <ContextoAvisos.Provider value={valor}>
      {children}
      <AvisoFlutuante avisos={avisos} aoFechar={fechar} />
    </ContextoAvisos.Provider>
  )
}

export function useAvisos(): (aviso: NovoAviso) => void {
  const mostrar = useContext(ContextoAvisos)
  if (!mostrar) throw new Error('useAvisos precisa estar dentro de ProvedorAvisos')
  return mostrar
}
