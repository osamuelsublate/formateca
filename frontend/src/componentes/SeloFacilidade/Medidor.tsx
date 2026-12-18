import estilos from './Medidor.module.css'

/** Medidor de 1 a 3 barrinhas, usado no selo e na escolha de facilidade. */
export function Medidor({ nivel }: { nivel: 1 | 2 | 3 }) {
  return (
    <span className={estilos.medidor} aria-hidden="true">
      {[1, 2, 3].map((barra) => (
        <span key={barra} className={`${estilos.barra} ${barra <= nivel ? estilos.cheia : ''}`} data-barra={barra} />
      ))}
    </span>
  )
}
