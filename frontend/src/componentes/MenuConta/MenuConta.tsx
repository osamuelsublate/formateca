import { IconChevronRight, IconLogout, IconPlugConnected, IconUsers } from '@tabler/icons-react'
import { DropdownMenu } from 'radix-ui'
import { useState } from 'react'
import { useNavigate } from 'react-router'

import { useAvisos } from '../../estado/avisos'
import { TEXTO_FALHA_SAIR, useSessao } from '../../estado/sessao'
import { useComputador } from '../../estado/tela'
import { FolhaInferior } from '../FolhaInferior/FolhaInferior'
import { Iniciais } from '../Iniciais/Iniciais'
import estilos from './MenuConta.module.css'

/**
 * Botão da conta (círculo com as iniciais, 44 x 44 px). No celular, abre uma folha com nome e
 * email, Equipe, Conectar IA e Sair. No computador (barra de cima, revisão 6), abre um menu
 * suspenso com nome e email, Conectar IA e Sair (a Equipe já está no centro da barra).
 */
export function MenuConta() {
  const { pessoa, sair } = useSessao()
  const mostrarAviso = useAvisos()
  const navegar = useNavigate()
  const computador = useComputador()
  const [aberto, setAberto] = useState(false)
  const [saindo, setSaindo] = useState(false)

  if (!pessoa) return null

  async function aoSair(fechar: () => void) {
    if (saindo) return
    setSaindo(true)
    if (await sair()) {
      fechar()
    } else {
      setSaindo(false)
      mostrarAviso({ tipo: 'erro', texto: TEXTO_FALHA_SAIR })
    }
  }

  if (computador) {
    return (
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger className={estilos.botaoConta} aria-label={`Conta de ${pessoa.nome}`}>
          <Iniciais nome={pessoa.nome} />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className={estilos.menu} align="end" sideOffset={8} collisionPadding={8}>
            <DropdownMenu.Label className={estilos.pessoaMenu}>
              <p className={estilos.nome}>{pessoa.nome}</p>
              <p className={estilos.email}>{pessoa.email}</p>
            </DropdownMenu.Label>
            <DropdownMenu.Separator className={estilos.separador} />
            <DropdownMenu.Item className={estilos.itemMenu} onSelect={() => navegar('/conectar-ia')}>
              <IconPlugConnected size={20} stroke={1.75} aria-hidden="true" />
              <span>Conectar IA</span>
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className={estilos.itemMenu}
              aria-busy={saindo || undefined}
              onSelect={(evento) => {
                evento.preventDefault()
                void aoSair(() => undefined)
              }}
            >
              <IconLogout size={20} stroke={1.75} aria-hidden="true" />
              <span>{saindo ? 'Saindo…' : 'Sair'}</span>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    )
  }

  return (
    <>
      <button
        type="button"
        className={estilos.botaoConta}
        onClick={() => setAberto(true)}
        aria-label={`Conta de ${pessoa.nome}`}
        aria-haspopup="dialog"
      >
        <Iniciais nome={pessoa.nome} />
      </button>

      <FolhaInferior aberta={aberto} aoMudar={setAberto} titulo="Conta" tituloOculto>
        <div className={estilos.pessoa}>
          <Iniciais nome={pessoa.nome} />
          <div className={estilos.dados}>
            <p className={estilos.nome}>{pessoa.nome}</p>
            <p className={estilos.email}>{pessoa.email}</p>
          </div>
        </div>

        <ul className={estilos.itens}>
          <li>
            <button
              type="button"
              className={estilos.item}
              onClick={() => {
                setAberto(false)
                navegar('/equipe')
              }}
            >
              <IconUsers size={24} stroke={1.75} aria-hidden="true" />
              <span>Equipe</span>
              <IconChevronRight size={20} stroke={1.75} aria-hidden="true" className={estilos.seta} />
            </button>
          </li>
          <li>
            <button
              type="button"
              className={estilos.item}
              onClick={() => {
                setAberto(false)
                navegar('/conectar-ia')
              }}
            >
              <IconPlugConnected size={24} stroke={1.75} aria-hidden="true" />
              <span>Conectar IA</span>
              <IconChevronRight size={20} stroke={1.75} aria-hidden="true" className={estilos.seta} />
            </button>
          </li>
        </ul>

        <button
          type="button"
          className={estilos.item}
          aria-busy={saindo || undefined}
          onClick={() => void aoSair(() => setAberto(false))}
        >
          <IconLogout size={24} stroke={1.75} aria-hidden="true" />
          <span>{saindo ? 'Saindo…' : 'Sair'}</span>
        </button>
      </FolhaInferior>
    </>
  )
}
