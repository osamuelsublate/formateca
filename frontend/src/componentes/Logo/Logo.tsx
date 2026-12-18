import estilos from './Logo.module.css'

type Versao = 'horizontal' | 'vertical' | 'simbolo'

const ARQUIVOS: Record<Versao, string> = {
  horizontal: '/marca/formateca-horizontal.svg',
  vertical: '/marca/formateca-vertical.svg',
  simbolo: '/marca/formateca-simbolo.svg',
}

type Props = {
  versao: Versao
  /** Altura do logo (uma variável de spec/visual.md); a largura acompanha a proporção. */
  tamanho: 'topo' | 'celular' | 'entrada'
  /** Dentro de um link que já diz "Formateca", o logo é só enfeite para leitor de tela. */
  decorativo?: boolean
}

/**
 * O logo da Formateca (identidade visual, spec/visual.md, revisão 13): as três lombadas com a terceira
 * verde. Versões branco e verde, para o fundo escuro do app. Sem esticar, sem trocar as cores.
 */
export function Logo({ versao, tamanho, decorativo = false }: Props) {
  return (
    <img
      src={ARQUIVOS[versao]}
      alt={decorativo ? '' : 'Formateca'}
      className={`${estilos.logo} ${estilos[tamanho]}`}
      draggable={false}
    />
  )
}
