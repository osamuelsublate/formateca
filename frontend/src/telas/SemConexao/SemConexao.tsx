import { useEffect, useRef } from 'react'

import { AvisoNoLugar } from '../../componentes/AvisoNoLugar/AvisoNoLugar'
import { Logo } from '../../componentes/Logo/Logo'
import { useSessao } from '../../estado/sessao'
import estilos from './SemConexao.module.css'

/** Ao abrir o app sem conseguir falar com a Formateca: explica e deixa tentar de novo. */
export function SemConexao() {
  const { tentarDeNovo, carregando } = useSessao()
  const titulo = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    titulo.current?.focus()
  }, [])

  return (
    <main className={estilos.tela}>
      <div className={estilos.coluna}>
        <p ref={titulo} tabIndex={-1} className={estilos.marca}>
          <Logo versao="vertical" tamanho="entrada" />
        </p>
        <AvisoNoLugar
          texto="Não deu para abrir a Formateca. Confira a internet e tente de novo."
          acao={{ texto: 'Tentar de novo', aoTocar: tentarDeNovo, ocupado: carregando }}
        />
      </div>
    </main>
  )
}
