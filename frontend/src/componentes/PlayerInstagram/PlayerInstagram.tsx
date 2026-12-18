import { IconAlertTriangle, IconBrandInstagram } from '@tabler/icons-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import type { Formato } from '../../api/formatos'
import {
  alturaGuardada,
  guardarAltura,
  ouvirQuadro,
  pedirVez,
  registrarPlayer,
  saiuDaTela,
} from '../../estado/coordenadorVideo'
import { Botao } from '../Botao/Botao'
import estilos from './PlayerInstagram.module.css'

/**
 * longe: fora do alcance (sem quadro); na-fila: perto da tela, esperando vaga para carregar;
 * carregando: quadro montado, esperando o MOUNTED; pronto: player à vista; erro: sem MOUNTED em 10 s.
 */
type Estado = 'longe' | 'na-fila' | 'carregando' | 'pronto' | 'erro'

const TEMPO_LIMITE_MS = 10_000

/** Quadro direto de incorporação do Instagram (spec/arquitetura.md, "Vídeo do Instagram"). */
export function PlayerInstagram({ formato }: { formato: Pick<Formato, 'id' | 'nome' | 'link' | 'incorporacao'> }) {
  const caixa = useRef<HTMLDivElement>(null)
  const quadro = useRef<HTMLIFrameElement>(null)
  const liberarVez = useRef<(() => void) | null>(null)

  const [estado, setEstado] = useState<Estado>('longe')
  const [altura, setAltura] = useState<number | undefined>(() => alturaGuardada(formato.id))
  const [largura, setLargura] = useState(0)
  const [montagem, setMontagem] = useState(0)

  const comQuadro = estado === 'carregando' || estado === 'pronto'

  // Recarregar o quadro para o vídeo e o volta ao começo, sem mudar a altura do cartão.
  const recarregar = useCallback(() => {
    setMontagem((atual) => atual + 1)
    setEstado('carregando')
  }, [])

  // Perto da tela (até uma tela de distância): entra na fila. Longe (mais de duas telas): descarrega.
  useEffect(() => {
    const elemento = caixa.current
    if (!elemento) return
    const perto = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) setEstado((atual) => (atual === 'longe' ? 'na-fila' : atual))
      },
      { rootMargin: '100% 0px' },
    )
    const longe = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) setEstado('longe')
      },
      { rootMargin: '200% 0px' },
    )
    // Reforço do "um vídeo por vez": o player que sai inteiro da tela é recarregado se estava tocando.
    const naTela = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting && quadro.current) saiuDaTela(quadro.current)
    })
    perto.observe(elemento)
    longe.observe(elemento)
    naTela.observe(elemento)
    return () => {
      perto.disconnect()
      longe.disconnect()
      naTela.disconnect()
    }
  }, [])

  // Fila: no máximo 3 players carregando ao mesmo tempo.
  useEffect(() => {
    if (estado === 'na-fila' && !liberarVez.current) {
      liberarVez.current = pedirVez(() => setEstado((atual) => (atual === 'na-fila' ? 'carregando' : atual)))
    }
    if (estado === 'pronto' || estado === 'erro' || estado === 'longe') {
      liberarVez.current?.()
      liberarVez.current = null
    }
  }, [estado])

  useEffect(() => () => liberarVez.current?.(), [])

  // Largura do cartão, enviada ao Instagram como no script oficial.
  useLayoutEffect(() => {
    if (comQuadro && caixa.current) setLargura(Math.round(caixa.current.clientWidth))
  }, [comQuadro, montagem])

  // O player do Instagram não se ajusta sozinho: se o cartão muda de largura (girar o celular,
  // mudar o tamanho da janela), o quadro recarrega com a largura nova.
  useEffect(() => {
    const elemento = caixa.current
    if (!comQuadro || !elemento || largura === 0) return
    let espera: number | undefined
    const observador = new ResizeObserver(() => {
      window.clearTimeout(espera)
      espera = window.setTimeout(() => {
        const nova = Math.round(elemento.clientWidth)
        if (Math.abs(nova - largura) > 24) {
          setLargura(nova)
          setAltura(undefined)
          setEstado('carregando')
        }
      }, 300)
    })
    observador.observe(elemento)
    return () => {
      window.clearTimeout(espera)
      observador.disconnect()
    }
  }, [comQuadro, largura])

  // Sem MOUNTED em 10 segundos: erro do vídeo.
  useEffect(() => {
    if (estado !== 'carregando') return
    const tempo = window.setTimeout(() => setEstado('erro'), TEMPO_LIMITE_MS)
    return () => window.clearTimeout(tempo)
  }, [estado, montagem])

  // Mensagens do quadro e registro para o "um vídeo por vez".
  useEffect(() => {
    const elemento = quadro.current
    if (!comQuadro || !elemento || largura === 0) return
    const desligar = ouvirQuadro(elemento, {
      aoMontar: () => setEstado((atual) => (atual === 'carregando' ? 'pronto' : atual)),
      aoMedir: (novaAltura) => {
        guardarAltura(formato.id, novaAltura)
        setAltura(novaAltura)
      },
    })
    const tirar = registrarPlayer(elemento, recarregar)
    return () => {
      desligar()
      tirar()
    }
  }, [comQuadro, montagem, largura, formato.id, recarregar])

  const endereco =
    largura > 0
      ? `${formato.incorporacao}?cr=1&wp=${largura}&rd=${encodeURIComponent(window.location.origin)}`
      : undefined

  return (
    <div
      ref={caixa}
      className={`${estilos.player} ${altura ? '' : estilos.semAltura}`}
      style={altura ? { height: altura } : undefined}
    >
      {comQuadro && endereco && (
        <iframe
          key={montagem}
          ref={quadro}
          src={endereco}
          title={`Vídeo do formato ${formato.nome}`}
          className={`${estilos.quadro} ${estado === 'pronto' ? estilos.visivel : ''}`}
          scrolling="no"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
        />
      )}

      {estado !== 'pronto' && estado !== 'erro' && (
        <div className={estilos.estado} aria-hidden={estado === 'longe' ? true : undefined}>
          <span className={estilos.girando} aria-hidden="true" />
          <span className={estilos.textoCarregando}>Carregando vídeo…</span>
        </div>
      )}

      {estado === 'erro' && (
        <div className={`${estilos.estado} ${estilos.erro}`} role="alert">
          <IconAlertTriangle size={24} stroke={1.75} aria-hidden="true" className={estilos.iconeErro} />
          <p className={estilos.textoErro}>
            Não deu para mostrar o vídeo. O post pode ter sido apagado ou ficado privado no Instagram.
          </p>
          <div className={estilos.botoesErro}>
            <Botao variante="secundario" onClick={recarregar}>
              Tentar de novo
            </Botao>
            <a className={estilos.abrir} href={formato.link} target="_blank" rel="noopener noreferrer">
              <IconBrandInstagram size={20} stroke={1.75} aria-hidden="true" />
              <span>Abrir no Instagram</span>
              <span className="so-leitor"> (abre em outra aba)</span>
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
