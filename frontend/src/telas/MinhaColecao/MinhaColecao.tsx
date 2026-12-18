import { IconBookmark } from '@tabler/icons-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router'

import { ErroApi } from '../../api/cliente'
import { apiColecao, type FormatoNaColecao } from '../../api/colecao'
import type { Formato } from '../../api/formatos'
import { Botao } from '../../componentes/Botao/Botao'
import { EstadoVazio } from '../../componentes/EstadoVazio/EstadoVazio'
import { PalcoFormatos } from '../../componentes/AnelFormatos/PalcoFormatos'
import { TopoTela } from '../../componentes/TopoTela/TopoTela'
import { focarCartao, useApagarFormato } from '../../estado/apagarFormato'
import { useAvisos } from '../../estado/avisos'
import { useDestaque } from '../../estado/destaque'

const DURACAO_SAIDA_MS = 200

function contagem(total: number): string {
  return `${total} ${total === 1 ? 'formato' : 'formatos'}`
}

function esperar(ms: number) {
  return new Promise((resolver) => window.setTimeout(resolver, ms))
}

export function MinhaColecao() {
  const navegar = useNavigate()
  const mostrarAviso = useAvisos()
  const titulo = useRef<HTMLHeadingElement>(null)

  const [estado, setEstado] = useState<'carregando' | 'erro' | 'pronta'>('carregando')
  const [formatos, setFormatos] = useState<FormatoNaColecao[]>([])
  const [saindo, setSaindo] = useState<ReadonlySet<number>>(new Set())

  /** Silencioso: recarrega sem trocar a lista pelos esqueletos (depois de editar). */
  const carregar = useCallback(async (silencioso = false) => {
    if (!silencioso) setEstado('carregando')
    try {
      const lista = await apiColecao.listar()
      setFormatos(lista.formatos)
      setEstado('pronta')
    } catch {
      if (!silencioso) setEstado('erro')
    }
  }, [])

  useEffect(() => {
    // Abrindo direto na janela de editar, o foco fica nela.
    if (window.location.pathname === '/colecao') titulo.current?.focus()
    void carregar()
  }, [carregar])

  const destaque = useDestaque(carregar, formatos, estado)
  const apagar = useApagarFormato(formatos, setFormatos)
  const saindoTodos = new Set([...saindo, ...apagar.saindo])

  function devolver(formato: FormatoNaColecao, indice: number) {
    setFormatos((lista) => {
      if (lista.some((f) => f.id === formato.id)) return lista
      const nova = [...lista]
      nova.splice(Math.min(indice, nova.length), 0, formato)
      return nova
    })
  }

  function retirar(id: number) {
    setFormatos((lista) => lista.filter((f) => f.id !== id))
  }

  async function desfazer(formato: FormatoNaColecao, indice: number) {
    devolver(formato, indice)
    try {
      await apiColecao.guardar(formato.id)
    } catch (erro) {
      retirar(formato.id)
      if (erro instanceof ErroApi && erro.status === 401) return
      mostrarAviso({ tipo: 'erro', texto: 'Não deu para guardar na coleção. Tente de novo.' })
    }
  }

  // "Na coleção" nesta tela tira o formato: o cartão sai e o aviso oferece "Desfazer" por 8 s.
  async function tirar(formato: Formato) {
    const indice = formatos.findIndex((f) => f.id === formato.id)
    const item = formatos[indice]
    if (!item) return
    setSaindo((atuais) => new Set(atuais).add(formato.id))
    const pedido = apiColecao.tirar(formato.id)
    await esperar(DURACAO_SAIDA_MS)
    retirar(formato.id)
    setSaindo((atuais) => {
      const novos = new Set(atuais)
      novos.delete(formato.id)
      return novos
    })
    focarCartao(indice)
    try {
      await pedido
      mostrarAviso({
        tipo: 'sucesso',
        texto: 'Tirado da coleção',
        acao: { texto: 'Desfazer', aoTocar: () => void desfazer(item, indice) },
      })
    } catch (erro) {
      devolver(item, indice)
      if (erro instanceof ErroApi && erro.status === 401) return
      mostrarAviso({ tipo: 'erro', texto: 'Não deu para tirar da coleção. Tente de novo.' })
    }
  }

  return (
    <main>
      <TopoTela
        ref={titulo}
        tituloSoNoCelular
        titulo="Minha coleção"
        texto={
          <>
            Só você vê esta coleção
            {estado === 'pronta' && <span className="numeros-tabulares"> · {contagem(formatos.length)}</span>}
          </>
        }
      />

      <PalcoFormatos
        estado={estado}
        formatos={formatos}
        destaque={destaque}
        saindo={saindoTodos}
        aoAlternarColecao={(formato) => void tirar(formato)}
        aoEditar={(formato) => navegar(`/colecao/formatos/${formato.id}/editar`)}
        aoApagar={apagar.pedirApagar}
        textoErro="Não deu para carregar a sua coleção. Confira a internet e tente de novo."
        aoTentarDeNovo={() => void carregar()}
        vazio={
          <EstadoVazio
            icone={<IconBookmark size={40} stroke={1.75} />}
            titulo="Sua coleção está vazia"
            texto="Na Biblioteca, toque em Guardar num formato para ter aqui os que você quer reproduzir."
          >
            <Botao variante="secundario" onClick={() => navegar('/')}>
              Ver a biblioteca
            </Botao>
          </EstadoVazio>
        }
      />

      {apagar.janela}

      {/* Janela de Editar formato, por cima do anel da coleção (o anel fica onde estava). */}
      <Outlet />
    </main>
  )
}
