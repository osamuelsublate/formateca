import { NIVEL_FACILIDADE, NOMES_FACILIDADE, type Facilidade } from '../../api/formatos'
import { Medidor } from './Medidor'
import estilos from './SeloFacilidade.module.css'

/** Pílula com o nível e o medidor; a mesma cor para os três níveis, o texto diz o nível. */
export function SeloFacilidade({ facilidade }: { facilidade: Facilidade }) {
  return (
    <span className={estilos.selo}>
      <Medidor nivel={NIVEL_FACILIDADE[facilidade]} />
      <span>
        <span className="so-leitor">Facilidade: </span>
        {NOMES_FACILIDADE[facilidade]}
      </span>
    </span>
  )
}
