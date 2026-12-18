import { IconAlertCircle, IconCircleCheck, IconX } from '@tabler/icons-react'
import { Toast } from 'radix-ui'

import estilos from './AvisoFlutuante.module.css'

export type Aviso = {
  id: number
  tipo: 'sucesso' | 'erro'
  texto: string
  /** Botão de texto opcional, como "Desfazer". */
  acao?: { texto: string; aoTocar: () => void }
}

type Props = {
  avisos: Aviso[]
  aoFechar: (id: number) => void
}

/**
 * Aviso flutuante (spec/visual.md): fica 5 s (8 s com "Desfazer"), pausa com o mouse ou o foco,
 * e é anunciado para leitor de tela sem roubar o foco.
 */
export function AvisoFlutuante({ avisos, aoFechar }: Props) {
  return (
    <Toast.Provider swipeDirection="down" label="Avisos">
      {avisos.map((aviso) => (
        <Toast.Root
          key={aviso.id}
          className={estilos.aviso}
          duration={aviso.acao ? 8000 : 5000}
          type={aviso.tipo === 'erro' ? 'foreground' : 'background'}
          onOpenChange={(aberto) => {
            if (!aberto) aoFechar(aviso.id)
          }}
        >
          {aviso.tipo === 'sucesso' ? (
            <IconCircleCheck size={24} stroke={1.75} aria-hidden="true" className={estilos.iconeSucesso} />
          ) : (
            <IconAlertCircle size={24} stroke={1.75} aria-hidden="true" className={estilos.iconeErro} />
          )}
          <Toast.Title className={estilos.texto}>{aviso.texto}</Toast.Title>
          {aviso.acao && (
            <Toast.Action asChild altText={aviso.acao.texto}>
              <button type="button" className={estilos.acao} onClick={aviso.acao.aoTocar}>
                {aviso.acao.texto}
              </button>
            </Toast.Action>
          )}
          <Toast.Close className={estilos.fechar} aria-label="Fechar">
            <IconX size={20} stroke={1.75} aria-hidden="true" />
          </Toast.Close>
        </Toast.Root>
      ))}
      <Toast.Viewport className={estilos.area} />
    </Toast.Provider>
  )
}
