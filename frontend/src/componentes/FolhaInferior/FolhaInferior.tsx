import { IconX } from '@tabler/icons-react'
import { Dialog } from 'radix-ui'
import { useRef, useState, type PointerEvent, type ReactNode, type RefObject } from 'react'

import { useComputador } from '../../estado/tela'
import estilos from './FolhaInferior.module.css'

type Props = {
  aberta: boolean
  aoMudar: (aberta: boolean) => void
  titulo: string
  /** Esconde o título (fica só para leitor de tela), como no menu da conta. */
  tituloOculto?: boolean
  /** Largura da janela no computador. */
  largura?: 'menu' | 'cadastro'
  /** Campo que recebe o foco ao abrir (em formulários, o primeiro campo). */
  focoInicial?: RefObject<HTMLElement | null>
  children: ReactNode
}

const DISTANCIA_PARA_FECHAR = 96

/**
 * Folha inferior (spec/visual.md): no celular sobe de baixo, com alça, e fecha arrastando para
 * baixo, tocando fora ou em "Fechar". No computador vira janela no centro.
 * O Radix Dialog cuida do foco, do Esc e do leitor de tela.
 */
export function FolhaInferior({
  aberta,
  aoMudar,
  titulo,
  tituloOculto = false,
  largura = 'menu',
  focoInicial,
  children,
}: Props) {
  const computador = useComputador()
  const [arrasto, setArrasto] = useState(0)
  const inicio = useRef<number | null>(null)

  function comecar(evento: PointerEvent<HTMLDivElement>) {
    // O botão "Fechar" fica no mesmo topo: tocar nele não começa um arrasto.
    if (computador || (evento.target as HTMLElement).closest('button')) return
    inicio.current = evento.clientY
    evento.currentTarget.setPointerCapture(evento.pointerId)
  }

  function mover(evento: PointerEvent<HTMLDivElement>) {
    if (inicio.current === null) return
    setArrasto(Math.max(0, evento.clientY - inicio.current))
  }

  function soltar() {
    if (inicio.current === null) return
    inicio.current = null
    if (arrasto > DISTANCIA_PARA_FECHAR) aoMudar(false)
    setArrasto(0)
  }

  const classeConteudo = [
    estilos.folha,
    computador ? estilos.janela : estilos.deBaixo,
    computador && largura === 'cadastro' ? estilos.janelaCadastro : '',
    arrasto > 0 ? estilos.arrastando : '',
  ].join(' ')

  return (
    <Dialog.Root open={aberta} onOpenChange={aoMudar}>
      <Dialog.Portal>
        <Dialog.Overlay className={estilos.veu} />
        <Dialog.Content
          className={classeConteudo}
          style={arrasto > 0 ? { transform: `translateY(${arrasto}px)` } : undefined}
          aria-describedby={undefined}
          onOpenAutoFocus={(evento) => {
            if (focoInicial?.current) {
              evento.preventDefault()
              focoInicial.current.focus()
            }
          }}
        >
          <div
            className={estilos.topo}
            onPointerDown={comecar}
            onPointerMove={mover}
            onPointerUp={soltar}
            onPointerCancel={soltar}
          >
            {!computador && <span className={estilos.alca} aria-hidden="true" />}
            <div className={estilos.linhaTitulo}>
              <Dialog.Title className={tituloOculto ? 'so-leitor' : estilos.titulo}>{titulo}</Dialog.Title>
              <Dialog.Close className={estilos.fechar} aria-label="Fechar">
                <IconX size={24} stroke={1.75} aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>
          <div className={estilos.corpo}>{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
