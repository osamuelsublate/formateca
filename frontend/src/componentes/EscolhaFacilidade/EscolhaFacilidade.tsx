import { IconAlertCircle, IconCheck } from '@tabler/icons-react'
import { useId, type KeyboardEvent, type Ref } from 'react'

import { NIVEL_FACILIDADE, NOMES_FACILIDADE, type Facilidade } from '../../api/formatos'
import { Medidor } from '../SeloFacilidade/Medidor'
import estilos from './EscolhaFacilidade.module.css'

type Props = {
  valor: Facilidade | null
  aoMudar: (valor: Facilidade) => void
  erro?: string
  /** Recebe o primeiro botão de escolha, para o foco ir até o grupo. */
  ref?: Ref<HTMLInputElement>
  onKeyDown?: (evento: KeyboardEvent<HTMLInputElement>) => void
}

const OPCOES: Facilidade[] = ['facil', 'media', 'dificil']

/**
 * Escolha de facilidade (spec/visual.md): 3 botões de escolha única lado a lado, nenhum marcado
 * de início. São rádios nativos, então as setas do teclado já funcionam.
 */
export function EscolhaFacilidade({ valor, aoMudar, erro, ref, onKeyDown }: Props) {
  const nomeGrupo = useId()
  const idErro = `${nomeGrupo}-erro`
  return (
    <fieldset className={estilos.grupo} aria-describedby={erro ? idErro : undefined}>
      <legend className={estilos.rotulo}>Facilidade de reproduzir</legend>
      <div className={`${estilos.opcoes} ${erro ? estilos.comErro : ''}`}>
        {OPCOES.map((opcao, indice) => {
          const marcada = valor === opcao
          return (
            <label key={opcao} className={`${estilos.opcao} ${marcada ? estilos.marcada : ''}`}>
              <input
                ref={indice === 0 ? ref : undefined}
                type="radio"
                name={nomeGrupo}
                value={opcao}
                checked={marcada}
                onChange={() => aoMudar(opcao)}
                onKeyDown={onKeyDown}
                aria-invalid={erro ? true : undefined}
                className="so-leitor"
              />
              {marcada && <IconCheck size={16} stroke={2.25} aria-hidden="true" />}
              <Medidor nivel={NIVEL_FACILIDADE[opcao]} />
              <span>{NOMES_FACILIDADE[opcao]}</span>
            </label>
          )
        })}
      </div>
      {erro && (
        <p id={idErro} className={estilos.erro}>
          <IconAlertCircle size={16} stroke={1.75} aria-hidden="true" className={estilos.iconeErro} />
          <span>{erro}</span>
        </p>
      )}
    </fieldset>
  )
}
