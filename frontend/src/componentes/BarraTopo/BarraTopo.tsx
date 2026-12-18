import { IconPlus } from '@tabler/icons-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'

import { enderecoMandar } from '../BarraInferior/BarraInferior'
import { Logo } from '../Logo/Logo'
import { MenuConta } from '../MenuConta/MenuConta'
import estilos from './BarraTopo.module.css'

/**
 * Barra de cima do computador (spec/visual.md, revisão 6), como na referência: "Formateca" à
 * esquerda; Biblioteca, Minha coleção e Equipe no centro; "+ Mandar formato" em pílula de contorno
 * e o círculo das iniciais (Conectar IA e Sair) à direita.
 */
export function BarraTopo() {
  const navegar = useNavigate()
  const { pathname } = useLocation()

  return (
    <header className={estilos.barra}>
      <Link to="/" className={estilos.marca} aria-label="Formateca, ir para a Biblioteca">
        <Logo versao="horizontal" tamanho="topo" decorativo />
      </Link>

      <nav className={estilos.vistas} aria-label="Navegação principal">
        <NavLink to="/" end className={estilos.vista}>
          Biblioteca
        </NavLink>
        <NavLink to="/colecao" className={estilos.vista}>
          Minha coleção
        </NavLink>
        <NavLink to="/equipe" className={estilos.vista}>
          Equipe
        </NavLink>
      </nav>

      <div className={estilos.acoes}>
        <button type="button" className={estilos.mandar} onClick={() => navegar(enderecoMandar(pathname))}>
          <IconPlus size={22} stroke={1.75} aria-hidden="true" />
          <span>Mandar formato</span>
        </button>
        <MenuConta />
      </div>
    </header>
  )
}
