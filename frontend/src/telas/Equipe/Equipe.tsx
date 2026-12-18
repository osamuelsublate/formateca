import { IconUserPlus } from '@tabler/icons-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { Pessoa } from '../../api/acesso'
import { apiPessoas } from '../../api/pessoas'
import { AvisoNoLugar } from '../../componentes/AvisoNoLugar/AvisoNoLugar'
import { Botao } from '../../componentes/Botao/Botao'
import { Esqueleto } from '../../componentes/Esqueleto/Esqueleto'
import { LinhaPessoa } from '../../componentes/LinhaPessoa/LinhaPessoa'
import { TopoTela } from '../../componentes/TopoTela/TopoTela'
import { useSessao } from '../../estado/sessao'
import { useComputador } from '../../estado/tela'
import { ConvidarPessoa } from './ConvidarPessoa'
import estilos from './Equipe.module.css'

export function Equipe() {
  const { pessoa: eu } = useSessao()
  const computador = useComputador()
  const titulo = useRef<HTMLHeadingElement>(null)

  const [estado, setEstado] = useState<'carregando' | 'erro' | 'pronta'>('carregando')
  const [pessoas, setPessoas] = useState<Pessoa[]>([])
  const [cadastrando, setCadastrando] = useState(false)

  const carregar = useCallback(async () => {
    setEstado('carregando')
    try {
      setPessoas(await apiPessoas.listar())
      setEstado('pronta')
    } catch {
      setEstado('erro')
    }
  }, [])

  useEffect(() => {
    titulo.current?.focus()
    void carregar()
  }, [carregar])

  const botaoCadastrar = (
    <Botao
      larguraTotal={!computador}
      icone={<IconUserPlus size={20} stroke={1.75} aria-hidden="true" />}
      onClick={() => setCadastrando(true)}
      aria-haspopup="dialog"
    >
      Convidar pessoa
    </Botao>
  )

  return (
    <main>
      <TopoTela
        ref={titulo}
        titulo="Equipe"
        texto="Todo mundo aqui vê e mexe na biblioteca."
        voltar
        acaoComputador={botaoCadastrar}
      />

      <div className={estilos.coluna}>
        {!computador && <div className={estilos.acao}>{botaoCadastrar}</div>}

        {estado === 'carregando' && (
          <ul className={estilos.lista} aria-busy="true" aria-label="Carregando a equipe">
            {[1, 2, 3].map((n) => (
              <li key={n} className={estilos.linhaEsqueleto}>
                <Esqueleto largura="var(--alvo-toque)" altura="var(--alvo-toque)" canto="50%" />
                <div className={estilos.textosEsqueleto}>
                  <Esqueleto largura="45%" altura="var(--linha-secundario)" />
                  <Esqueleto largura="65%" altura="var(--linha-secundario)" />
                </div>
              </li>
            ))}
          </ul>
        )}

        {estado === 'erro' && (
          <AvisoNoLugar
            texto="Não deu para carregar a equipe. Confira a internet e tente de novo."
            acao={{ texto: 'Tentar de novo', aoTocar: () => void carregar() }}
          />
        )}

        {estado === 'pronta' && (
          <>
            <ul className={estilos.lista}>
              {pessoas.map((pessoa) => (
                <LinhaPessoa key={pessoa.id} pessoa={pessoa} ehVoce={pessoa.id === eu?.id} />
              ))}
            </ul>
            {pessoas.length === 1 && (
              <p className={estilos.so}>Só você por enquanto. Convide a equipe para todo mundo mandar formatos.</p>
            )}
          </>
        )}
      </div>

      <ConvidarPessoa aberta={cadastrando} aoMudar={setCadastrando} />
    </main>
  )
}
