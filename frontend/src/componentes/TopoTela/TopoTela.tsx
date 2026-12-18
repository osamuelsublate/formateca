import { IconArrowLeft } from '@tabler/icons-react'
import { forwardRef, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'

import { useComputador } from '../../estado/tela'
import { Logo } from '../Logo/Logo'
import { MenuConta } from '../MenuConta/MenuConta'
import estilos from './TopoTela.module.css'

type Props = {
  titulo: string
  /** Texto secundário embaixo do título, como "32 formatos". */
  texto?: ReactNode
  /** Seta "Voltar" no celular (Equipe). */
  voltar?: boolean
  /** Ação à direita do título no computador (Equipe: "Cadastrar pessoa"). */
  acaoComputador?: ReactNode
  /**
   * Biblioteca e Minha coleção (revisões 7 e 8): no computador, o anel ocupa a tela e a barra de cima
   * já diz onde a pessoa está; no celular, topo enxuto com "Formateca". O título fica para leitor de
   * tela (e para o foco ao trocar de tela).
   */
  tituloSoNoCelular?: boolean
}

/**
 * Topo fixo de 56 px: título à esquerda, texto secundário embaixo e, no celular,
 * o botão da conta à direita. O título recebe o foco ao trocar de tela.
 */
export const TopoTela = forwardRef<HTMLHeadingElement, Props>(function TopoTela(
  { titulo, texto, voltar = false, acaoComputador, tituloSoNoCelular = false },
  ref,
) {
  const computador = useComputador()
  const navegar = useNavigate()

  if (tituloSoNoCelular) {
    if (computador) {
      return (
        <h1 ref={ref} tabIndex={-1} className="so-leitor">
          {titulo}
        </h1>
      )
    }
    // Celular (revisão 8): topo enxuto, com "Formateca" e as iniciais; o título fica para leitor de tela.
    return (
      <header className={`${estilos.topo} ${estilos.enxuto}`}>
        <Link to="/" className={estilos.marca} aria-label="Formateca, ir para a Biblioteca">
          <Logo versao="horizontal" tamanho="celular" decorativo />
        </Link>
        <h1 ref={ref} tabIndex={-1} className="so-leitor">
          {titulo}
        </h1>
        <MenuConta />
      </header>
    )
  }

  return (
    <header className={estilos.topo}>
      {voltar && !computador && (
        <button type="button" className={estilos.voltar} onClick={() => navegar('/')} aria-label="Voltar">
          <IconArrowLeft size={24} stroke={1.75} aria-hidden="true" />
        </button>
      )}
      <div className={estilos.titulos}>
        <h1 ref={ref} tabIndex={-1} className={estilos.titulo}>
          {titulo}
        </h1>
        {texto && <p className={estilos.texto}>{texto}</p>}
      </div>
      {computador ? acaoComputador : <MenuConta />}
    </header>
  )
})
