import { IconAlertCircle, IconAlertTriangle } from '@tabler/icons-react'

import { Botao } from '../Botao/Botao'
import estilos from './AvisoNoLugar.module.css'

type Props = {
  texto: string
  tipo?: 'erro' | 'alerta'
  acao?: { texto: string; aoTocar: () => void; ocupado?: boolean }
}

/** Erro de carregamento da lista ou de envio, mostrado no lugar (spec/visual.md). */
export function AvisoNoLugar({ texto, tipo = 'erro', acao }: Props) {
  const Icone = tipo === 'erro' ? IconAlertCircle : IconAlertTriangle
  return (
    <div className={`${estilos.aviso} ${tipo === 'erro' ? estilos.erro : estilos.alerta}`} role="alert">
      <div className={estilos.linha}>
        <Icone size={24} stroke={1.75} aria-hidden="true" className={estilos.icone} />
        <p className={estilos.texto}>{texto}</p>
      </div>
      {acao && (
        <Botao variante="secundario" onClick={acao.aoTocar} ocupado={acao.ocupado} className={estilos.botao}>
          {acao.texto}
        </Botao>
      )}
    </div>
  )
}
