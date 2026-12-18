import { IconBooks } from '@tabler/icons-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router'

import { ErroApi } from '../../api/cliente'
import { apiColecao } from '../../api/colecao'
import { apiFormatos, type Formato } from '../../api/formatos'
import { Botao } from '../../componentes/Botao/Botao'
import { EstadoVazio } from '../../componentes/EstadoVazio/EstadoVazio'
import { PalcoFormatos } from '../../componentes/AnelFormatos/PalcoFormatos'
import { TopoTela } from '../../componentes/TopoTela/TopoTela'
import { useApagarFormato } from '../../estado/apagarFormato'
import { useAvisos } from '../../estado/avisos'
import { useDestaque } from '../../estado/destaque'

function contagem(total: number): string {
  return `${total} ${total === 1 ? 'formato' : 'formatos'}`
}

export function Biblioteca() {
  const navegar = useNavigate()
  const mostrarAviso = useAvisos()
  const titulo = useRef<HTMLHeadingElement>(null)

  const [estado, setEstado] = useState<'carregando' | 'erro' | 'pronta'>('carregando')
  const [formatos, setFormatos] = useState<Formato[]>([])

  /** Silencioso: recarrega sem trocar a lista pelos esqueletos (depois de mandar ou editar). */
  const carregar = useCallback(async (silencioso = false) => {
    if (!silencioso) setEstado('carregando')
    try {
      const lista = await apiFormatos.listar()
      setFormatos(lista.formatos)
      setEstado('pronta')
    } catch {
      if (!silencioso) setEstado('erro')
    }
  }, [])

  useEffect(() => {
    // Abrindo direto numa janela (/mandar, editar), o foco fica nela, não no título que está por trás.
    if (window.location.pathname === '/') titulo.current?.focus()
    void carregar()
  }, [carregar])

  const destaque = useDestaque(carregar, formatos, estado)
  const apagar = useApagarFormato(formatos, setFormatos)

  // Guardar / tirar da coleção: troca na hora e volta atrás se a API falhar.
  async function alternarColecao(formato: Formato) {
    const guardar = !formato.na_minha_colecao
    const marcar = (valor: boolean) =>
      setFormatos((lista) => lista.map((f) => (f.id === formato.id ? { ...f, na_minha_colecao: valor } : f)))
    marcar(guardar)
    try {
      if (guardar) await apiColecao.guardar(formato.id)
      else await apiColecao.tirar(formato.id)
      mostrarAviso({ tipo: 'sucesso', texto: guardar ? 'Guardado na coleção' : 'Tirado da coleção' })
    } catch (erro) {
      marcar(!guardar)
      if (erro instanceof ErroApi && erro.status === 401) return
      mostrarAviso({
        tipo: 'erro',
        texto: guardar ? 'Não deu para guardar na coleção. Tente de novo.' : 'Não deu para tirar da coleção. Tente de novo.',
      })
    }
  }

  return (
    <main>
      <TopoTela
        ref={titulo}
        tituloSoNoCelular
        titulo="Biblioteca"
        texto={estado === 'pronta' ? <span className="numeros-tabulares">{contagem(formatos.length)}</span> : undefined}
      />

      <PalcoFormatos
        estado={estado}
        formatos={formatos}
        destaque={destaque}
        saindo={apagar.saindo}
        aoAlternarColecao={(formato) => void alternarColecao(formato)}
        aoEditar={(formato) => navegar(`/formatos/${formato.id}/editar`)}
        aoApagar={apagar.pedirApagar}
        textoErro="Não deu para carregar a biblioteca. Confira a internet e tente de novo."
        aoTentarDeNovo={() => void carregar()}
        vazio={
          <EstadoVazio
            icone={<IconBooks size={40} stroke={1.75} />}
            titulo="A biblioteca está vazia"
            texto="Achou um conteúdo bom no Instagram? Copie o link e mande o primeiro formato."
          >
            <Botao onClick={() => navegar('/mandar')}>Mandar formato</Botao>
            <Botao variante="texto" onClick={() => navegar('/equipe')}>
              Cadastrar a equipe
            </Botao>
          </EstadoVazio>
        }
      />

      {apagar.janela}

      {/* Janelas de Mandar formato e Editar formato, por cima do anel (o anel fica onde estava). */}
      <Outlet />
    </main>
  )
}
