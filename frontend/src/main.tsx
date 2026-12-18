import '@fontsource-variable/plus-jakarta-sans'
import './tema/variaveis.css'
import './tema/base.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'

import { ProvedorAvisos } from './estado/avisos'
import { ProvedorSessao } from './estado/sessao'
import { roteador } from './rotas'

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <ProvedorSessao>
      <ProvedorAvisos>
        <RouterProvider router={roteador} />
      </ProvedorAvisos>
    </ProvedorSessao>
  </StrictMode>,
)
