import { IconTrash } from '@tabler/icons-react'
import { AlertDialog } from 'radix-ui'
import { useRef } from 'react'

import { Botao } from '../Botao/Botao'
import estilos from './JanelaConfirmacao.module.css'

type Props = {
  aberta: boolean
  aoMudar: (aberta: boolean) => void
  titulo: string
  texto: string
  textoPerigo: string
  textoCancelar?: string
  aoConfirmar: () => void
  ocupado?: boolean
  textoOcupado?: string
}

/**
 * Janela de confirmação (spec/visual.md): usada só para apagar formato e descartar formulário.
 * O foco começa em "Cancelar"; Esc e tocar fora fecham sem fazer nada.
 */
export function JanelaConfirmacao({
  aberta,
  aoMudar,
  titulo,
  texto,
  textoPerigo,
  textoCancelar = 'Cancelar',
  aoConfirmar,
  ocupado = false,
  textoOcupado,
}: Props) {
  const cancelar = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog.Root open={aberta} onOpenChange={(nova) => !ocupado && aoMudar(nova)}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay
          className={estilos.veu}
          onClick={() => !ocupado && aoMudar(false)}
        />
        <AlertDialog.Content
          className={estilos.janela}
          onOpenAutoFocus={(evento) => {
            evento.preventDefault()
            cancelar.current?.focus()
          }}
        >
          <AlertDialog.Title className={estilos.titulo}>{titulo}</AlertDialog.Title>
          <AlertDialog.Description className={estilos.texto}>{texto}</AlertDialog.Description>
          <div className={estilos.botoes}>
            <Botao
              variante="perigo"
              larguraTotal
              className={estilos.perigo}
              icone={<IconTrash size={18} stroke={1.75} aria-hidden="true" />}
              ocupado={ocupado}
              textoOcupado={textoOcupado}
              onClick={aoConfirmar}
            >
              {textoPerigo}
            </Botao>
            <AlertDialog.Cancel asChild>
              <Botao ref={cancelar} variante="secundario" larguraTotal className={estilos.cancelar}>
                {textoCancelar}
              </Botao>
            </AlertDialog.Cancel>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
