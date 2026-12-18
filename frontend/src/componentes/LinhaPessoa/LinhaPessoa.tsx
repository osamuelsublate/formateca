import type { Pessoa } from '../../api/acesso'
import { Iniciais } from '../Iniciais/Iniciais'
import estilos from './LinhaPessoa.module.css'

/** Linha de 64 px da Equipe: iniciais, nome, email e a etiqueta "Você". */
export function LinhaPessoa({ pessoa, ehVoce }: { pessoa: Pessoa; ehVoce: boolean }) {
  return (
    <li className={estilos.linha}>
      <Iniciais nome={pessoa.nome} tamanho="pequeno" />
      <div className={estilos.dados}>
        <p className={estilos.nome}>
          <span>{pessoa.nome}</span>
          {ehVoce && <span className={estilos.voce}>Você</span>}
        </p>
        <p className={estilos.email}>{pessoa.email}</p>
      </div>
    </li>
  )
}
