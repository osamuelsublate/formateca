import type { ReactNode } from 'react'
import { Navigate, createBrowserRouter } from 'react-router'

import { Casca } from './componentes/Casca/Casca'
import { useSessao } from './estado/sessao'
import { Biblioteca } from './telas/Biblioteca/Biblioteca'
import { ConectarIA } from './telas/ConectarIA/ConectarIA'
import { CriarConta } from './telas/CriarConta/CriarConta'
import { Entrar } from './telas/Entrar/Entrar'
import { Equipe } from './telas/Equipe/Equipe'
import { MandarFormato } from './telas/MandarFormato/MandarFormato'
import { MinhaColecao } from './telas/MinhaColecao/MinhaColecao'
import { SemConexao } from './telas/SemConexao/SemConexao'

/** Telas que exigem sessão: sem ela, vão para Entrar. */
function Protegida({ children }: { children: ReactNode }) {
  const { carregando, pessoa, semConexao } = useSessao()
  if (semConexao) return <SemConexao />
  if (carregando) return null
  if (!pessoa) return <Navigate to="/entrar" replace />
  return children
}

/** Quem já entrou não vê a tela Entrar. */
function SoSemSessao({ children }: { children: ReactNode }) {
  const { carregando, pessoa } = useSessao()
  if (carregando) return null
  if (pessoa) return <Navigate to="/" replace />
  return children
}

export const roteador = createBrowserRouter([
  // Link de convite (spec/telas.md, tela 6): aberto sem sessão; quem cria a conta já entra.
  { path: '/convite/:codigo', element: <CriarConta /> },
  {
    path: '/entrar',
    element: (
      <SoSemSessao>
        <Entrar />
      </SoSemSessao>
    ),
  },
  {
    element: (
      <Protegida>
        <Casca />
      </Protegida>
    ),
    children: [
      {
        // Mandar formato e Editar formato abrem como janela por cima da lista (spec/visual.md, revisão 3):
        // a lista não sai da tela, então "Cancelar" e "Salvar" voltam para o mesmo ponto.
        path: '/',
        element: <Biblioteca />,
        children: [
          { path: 'mandar', element: <MandarFormato modo="novo" voltarPara="/" /> },
          { path: 'formatos/:id/editar', element: <MandarFormato modo="editar" voltarPara="/" /> },
        ],
      },
      {
        path: '/colecao',
        element: <MinhaColecao />,
        children: [
          { path: 'mandar', element: <MandarFormato modo="novo" voltarPara="/colecao" /> },
          { path: 'formatos/:id/editar', element: <MandarFormato modo="editar" voltarPara="/colecao" /> },
        ],
      },
      { path: '/equipe', element: <Equipe /> },
      { path: '/conectar-ia', element: <ConectarIA /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
