import { IconAlertCircle } from '@tabler/icons-react'
import {
  useId,
  useMemo,
  useState,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'

import estilos from './Campo.module.css'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'value' | 'onChange'> & {
  rotulo: string
  valor: string
  aoMudar: (valor: string) => void
  ajuda?: string
  /** Texto do erro; pode trazer um link junto (ex.: "Ver na biblioteca"). */
  erro?: ReactNode
  /** Botão de texto dentro do campo, à direita (ex.: "Colar"). */
  acaoInterna?: { texto: string; rotuloAcessivel?: string; aoTocar: () => void }
  /** Sugestões que aparecem embaixo ao tocar no campo (spec/visual.md, revisão 11). */
  sugestoes?: string[]
  ref?: Ref<HTMLInputElement>
}

/** Sem diferença de maiúsculas, acentos e espaços repetidos. */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('pt-BR')
}

/**
 * Campo de formulário (spec/visual.md, Componentes > Campos e formulários):
 * rótulo sempre visível, ajuda e erro embaixo e ligados ao campo para leitor de tela.
 * Em campos de senha, o botão "Mostrar"/"Ocultar" fica dentro do campo.
 * Com `sugestoes`, vira caixa de combinação: a lista aparece embaixo e filtra conforme digita.
 */
export function Campo({
  rotulo,
  valor,
  aoMudar,
  ajuda,
  erro,
  acaoInterna,
  sugestoes,
  type = 'text',
  ref,
  onKeyDown,
  onFocus,
  onBlur,
  ...resto
}: Props) {
  const id = useId()
  const idAjuda = `${id}-ajuda`
  const idErro = `${id}-erro`
  const idLista = `${id}-lista`
  const ehSenha = type === 'password'
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [listaAberta, setListaAberta] = useState(false)
  const [marcada, setMarcada] = useState(-1)

  const descricao = erro ? idErro : ajuda ? idAjuda : undefined

  const filtradas = useMemo(() => {
    if (!sugestoes) return []
    const busca = normalizar(valor)
    // O nome já escrito igual a uma sugestão não precisa aparecer sozinho na lista.
    const lista = busca ? sugestoes.filter((s) => normalizar(s).includes(busca)) : sugestoes
    return lista.length === 1 && normalizar(lista[0]) === busca ? [] : lista
  }, [sugestoes, valor])

  const mostrarLista = listaAberta && filtradas.length > 0

  function escolher(sugestao: string) {
    aoMudar(sugestao)
    setListaAberta(false)
    setMarcada(-1)
  }

  function teclar(evento: KeyboardEvent<HTMLInputElement>) {
    if (sugestoes) {
      if (evento.key === 'ArrowDown') {
        evento.preventDefault()
        setListaAberta(true)
        setMarcada((atual) => Math.min(atual + 1, filtradas.length - 1))
        return
      }
      if (evento.key === 'ArrowUp' && mostrarLista) {
        evento.preventDefault()
        setMarcada((atual) => Math.max(atual - 1, -1))
        return
      }
      if (evento.key === 'Enter' && mostrarLista && marcada >= 0) {
        evento.preventDefault()
        escolher(filtradas[marcada])
        return
      }
      if (evento.key === 'Escape' && mostrarLista) {
        // Fecha só a lista, não a janela.
        evento.preventDefault()
        evento.stopPropagation()
        setListaAberta(false)
        setMarcada(-1)
        return
      }
    }
    onKeyDown?.(evento)
  }

  return (
    <div className={estilos.campo}>
      <label htmlFor={id} className={estilos.rotulo}>
        {rotulo}
      </label>
      <div className={`${estilos.caixa} ${erro ? estilos.comErro : ''}`}>
        <input
          {...resto}
          ref={ref}
          id={id}
          type={ehSenha && mostrarSenha ? 'text' : type}
          value={valor}
          onChange={(evento) => {
            aoMudar(evento.target.value)
            if (sugestoes) {
              setListaAberta(true)
              setMarcada(-1)
            }
          }}
          onFocus={(evento: FocusEvent<HTMLInputElement>) => {
            if (sugestoes) setListaAberta(true)
            onFocus?.(evento)
          }}
          onBlur={(evento: FocusEvent<HTMLInputElement>) => {
            setListaAberta(false)
            setMarcada(-1)
            onBlur?.(evento)
          }}
          onClick={() => sugestoes && setListaAberta(true)}
          onKeyDown={teclar}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricao}
          {...(sugestoes
            ? {
                role: 'combobox',
                'aria-autocomplete': 'list' as const,
                'aria-expanded': mostrarLista,
                'aria-controls': idLista,
                'aria-activedescendant': mostrarLista && marcada >= 0 ? `${idLista}-${marcada}` : undefined,
              }
            : {})}
          className={estilos.entrada}
        />
        {ehSenha && (
          <button
            type="button"
            className={estilos.botaoInterno}
            onClick={() => setMostrarSenha((atual) => !atual)}
            aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {mostrarSenha ? 'Ocultar' : 'Mostrar'}
          </button>
        )}
        {acaoInterna && (
          <button
            type="button"
            className={estilos.botaoInterno}
            onClick={acaoInterna.aoTocar}
            aria-label={acaoInterna.rotuloAcessivel}
          >
            {acaoInterna.texto}
          </button>
        )}
      </div>
      {sugestoes && (
        <ul
          id={idLista}
          role="listbox"
          aria-label={`${rotulo}: nomes que já existem`}
          className={estilos.sugestoes}
          hidden={!mostrarLista}
        >
          {filtradas.map((sugestao, indice) => (
            <li
              key={sugestao}
              id={`${idLista}-${indice}`}
              role="option"
              aria-selected={indice === marcada}
              className={`${estilos.sugestao} ${indice === marcada ? estilos.sugestaoMarcada : ''}`}
              // Sem tirar o foco do campo (o toque não fecha a lista antes de escolher).
              onMouseDown={(evento) => evento.preventDefault()}
              onClick={() => escolher(sugestao)}
            >
              {sugestao}
            </li>
          ))}
        </ul>
      )}
      {erro ? (
        <p id={idErro} className={estilos.erro}>
          <IconAlertCircle size={16} stroke={1.75} aria-hidden="true" className={estilos.iconeErro} />
          <span>{erro}</span>
        </p>
      ) : ajuda ? (
        <p id={idAjuda} className={estilos.ajuda}>
          {ajuda}
        </p>
      ) : null}
    </div>
  )
}
