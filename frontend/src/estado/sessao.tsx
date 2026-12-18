import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { apiAcesso, type Pessoa } from '../api/acesso'
import { ErroApi, quandoPerderSessao } from '../api/cliente'

type EstadoSessao = {
  /** true enquanto o app ainda pergunta ao backend se já existe sessão. */
  carregando: boolean
  pessoa: Pessoa | null
  /** true quando a sessão venceu enquanto a pessoa usava o app. */
  sessaoTerminou: boolean
  /** true quando, ao abrir o app, não deu para falar com o backend (não é o mesmo que estar fora). */
  semConexao: boolean
  tentarDeNovo: () => void
  definirPessoa: (pessoa: Pessoa) => void
  sair: () => Promise<boolean>
}

export const TEXTO_FALHA_SAIR = 'Não deu para sair agora. Confira a internet e tente de novo.'

const ContextoSessao = createContext<EstadoSessao | null>(null)

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [carregando, setCarregando] = useState(true)
  const [pessoa, setPessoa] = useState<Pessoa | null>(null)
  const [sessaoTerminou, setSessaoTerminou] = useState(false)
  const [semConexao, setSemConexao] = useState(false)
  const [tentativa, setTentativa] = useState(0)
  const pessoaAtual = useRef<Pessoa | null>(null)
  pessoaAtual.current = pessoa

  useEffect(() => {
    // Qualquer 401 depois de ter tido sessão leva para Entrar com "Sua sessão terminou".
    quandoPerderSessao(() => {
      if (pessoaAtual.current) {
        setPessoa(null)
        setSessaoTerminou(true)
      }
    })
    return () => quandoPerderSessao(null)
  }, [])

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    apiAcesso
      .quemSouEu()
      .then((encontrada) => {
        if (!ativo) return
        setPessoa(encontrada)
        setSemConexao(false)
      })
      .catch((erro) => {
        if (!ativo) return
        setPessoa(null)
        setSemConexao(erro instanceof ErroApi && erro.codigo === 'sem_conexao')
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [tentativa])

  const tentarDeNovo = useCallback(() => setTentativa((n) => n + 1), [])

  const definirPessoa = useCallback((nova: Pessoa) => {
    setPessoa(nova)
    setSessaoTerminou(false)
  }, [])

  /** Devolve false se não deu para sair (sem conexão): a sessão continua, e quem chamou avisa. */
  const sair = useCallback(async () => {
    const tinha = pessoaAtual.current
    pessoaAtual.current = null
    try {
      await apiAcesso.sair()
    } catch (erro) {
      // 401: a sessão já tinha acabado, então sair deu certo do mesmo jeito.
      if (!(erro instanceof ErroApi) || erro.status !== 401) {
        pessoaAtual.current = tinha
        return false
      }
    }
    setPessoa(null)
    setSessaoTerminou(false)
    return true
  }, [])

  const valor = useMemo(
    () => ({ carregando, pessoa, sessaoTerminou, semConexao, tentarDeNovo, definirPessoa, sair }),
    [carregando, pessoa, sessaoTerminou, semConexao, tentarDeNovo, definirPessoa, sair],
  )

  return <ContextoSessao.Provider value={valor}>{children}</ContextoSessao.Provider>
}

export function useSessao(): EstadoSessao {
  const contexto = useContext(ContextoSessao)
  if (!contexto) throw new Error('useSessao precisa estar dentro de ProvedorSessao')
  return contexto
}
