import { IconDots, IconPencil, IconTrash } from '@tabler/icons-react'
import { DropdownMenu } from 'radix-ui'

import estilos from './MenuMaisOpcoes.module.css'

type Props = {
  nomeFormato: string
  aoEditar?: () => void
  aoApagar?: () => void
}

/**
 * Três pontinhos do cartão (spec/visual.md, Menu "Mais opções"): "Editar formato" e, por último,
 * "Apagar formato" em vermelho. Fecha com Esc ou tocando fora; o foco volta aos três pontinhos.
 */
export function MenuMaisOpcoes({ nomeFormato, aoEditar, aoApagar }: Props) {
  if (!aoEditar && !aoApagar) return null
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className={estilos.gatilho} aria-label={`Mais opções de ${nomeFormato}`}>
        <IconDots size={24} stroke={1.75} aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className={estilos.menu} align="end" sideOffset={4} collisionPadding={8}>
          {aoEditar && (
            <DropdownMenu.Item className={estilos.item} onSelect={aoEditar}>
              <IconPencil size={20} stroke={1.75} aria-hidden="true" />
              <span>Editar formato</span>
            </DropdownMenu.Item>
          )}
          {aoApagar && (
            <DropdownMenu.Item className={`${estilos.item} ${estilos.perigo}`} onSelect={aoApagar}>
              <IconTrash size={20} stroke={1.75} aria-hidden="true" />
              <span>Apagar formato</span>
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
