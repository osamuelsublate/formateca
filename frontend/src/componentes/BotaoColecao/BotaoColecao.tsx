import { IconBookmark, IconBookmarkFilled } from '@tabler/icons-react'

import estilos from './BotaoColecao.module.css'

type Props = {
  naColecao: boolean
  /** Nome do formato, para o leitor de tela saber de qual cartão é o botão. */
  nomeFormato: string
  aoTocar: () => void
}

/**
 * Botão da coleção (spec/visual.md): "Guardar" com marcador de contorno, ou "Na coleção" com o
 * marcador preenchido e contorno verde-limão (como na referência). Para leitor de tela, "Guardar na coleção", pressionado ou não.
 */
export function BotaoColecao({ naColecao, nomeFormato, aoTocar }: Props) {
  return (
    <button
      type="button"
      className={`${estilos.botao} ${naColecao ? estilos.naColecao : ''}`}
      aria-pressed={naColecao}
      aria-label={`Guardar na coleção: ${nomeFormato}`}
      onClick={aoTocar}
    >
      {naColecao ? (
        <IconBookmarkFilled size={18} aria-hidden="true" />
      ) : (
        <IconBookmark size={18} stroke={1.75} aria-hidden="true" />
      )}
      <span aria-hidden="true">{naColecao ? 'Na coleção' : 'Guardar'}</span>
    </button>
  )
}
