import { useState, type Dispatch, type SetStateAction } from 'react'

import { ErroApi } from '../api/cliente'
import { apiFormatos, type Formato } from '../api/formatos'
import { JanelaConfirmacao } from '../componentes/JanelaConfirmacao/JanelaConfirmacao'
import { useAvisos } from './avisos'

const DURACAO_SAIDA_MS = 200

/** Foco no nome do cartão que ficou no lugar do que saiu (ou no último, se saiu o último). */
export function focarCartao(indice: number) {
  window.requestAnimationFrame(() => {
    const nomes = document.querySelectorAll<HTMLElement>('main article h2')
    nomes[Math.min(indice, nomes.length - 1)]?.focus()
  })
}

/**
 * Apagar formato numa lista (Biblioteca ou Minha coleção): janela de confirmação, operação 13,
 * cartão saindo em 200 ms, aviso "Formato apagado" e foco no cartão seguinte.
 * Regra de spec/telas.md: o app não apaga sem confirmar.
 */
export function useApagarFormato<T extends Formato>(formatos: T[], setFormatos: Dispatch<SetStateAction<T[]>>) {
  const mostrarAviso = useAvisos()
  const [pedido, setPedido] = useState<T | null>(null)
  const [aberta, setAberta] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [saindo, setSaindo] = useState<ReadonlySet<number>>(new Set())

  function pedirApagar(formato: Formato) {
    const item = formatos.find((f) => f.id === formato.id)
    if (!item) return
    setPedido(item)
    setAberta(true)
  }

  async function confirmar() {
    if (!pedido || ocupado) return
    const alvo = pedido
    const indice = formatos.findIndex((f) => f.id === alvo.id)
    setOcupado(true)
    try {
      await apiFormatos.apagar(alvo.id)
    } catch (erro) {
      setOcupado(false)
      setAberta(false)
      if (erro instanceof ErroApi && erro.status === 401) return
      mostrarAviso({ tipo: 'erro', texto: 'Não deu para apagar agora. Confira a internet e tente de novo.' })
      return
    }
    setOcupado(false)
    setAberta(false)
    setSaindo((atuais) => new Set(atuais).add(alvo.id))
    window.setTimeout(() => {
      setFormatos((lista) => lista.filter((f) => f.id !== alvo.id))
      setSaindo((atuais) => {
        const novos = new Set(atuais)
        novos.delete(alvo.id)
        return novos
      })
      focarCartao(indice)
    }, DURACAO_SAIDA_MS)
    mostrarAviso({ tipo: 'sucesso', texto: 'Formato apagado' })
  }

  const janela = (
    <JanelaConfirmacao
      aberta={aberta}
      aoMudar={setAberta}
      titulo={`Apagar "${pedido?.nome ?? ''}"?`}
      texto="Ele sai da biblioteca e da coleção de todo mundo. Não dá para desfazer."
      textoPerigo="Apagar formato"
      textoOcupado="Apagando…"
      ocupado={ocupado}
      aoConfirmar={() => void confirmar()}
    />
  )

  return { pedirApagar, saindo, janela }
}
